"use client";

import Image from "next/image";
import Link from "next/link";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { formatInr } from "@/lib/craftData";
import { ArrowRightIcon } from "./Icons";

import {BoardModeration,type Section} from "./BoardModeration"
import {firebase} from "@/lib/firebase"
import {account,overview,remove} from "@/lib/market.mjs"
import {onAuthStateChanged,signInWithPopup,GoogleAuthProvider,signOut} from "firebase/auth"
import {setDoc,doc,deleteDoc,serverTimestamp} from "firebase/firestore/lite"

interface AdminMetrics {
  totalUsers: number;
  newUsers7d: number;
  referredUsers: number;
  totalListings: number;
  totalValueInr: number;
  totalSaved: number;
  totalInquiries: number;
}

interface AdminCategoryStat {
  category: string;
  count: number;
  totalValue: number;
}

interface AdminUserRow {
  blocked:boolean;
  id: string;
  name: string;
  email: string;
  city: string;
  referralCode: string;
  referralCount: number;
  referredByName: string;
  listingsCount: number;
  joinedAt: string;
}

interface AdminListingRow {
  id: string;
  title: string;
  price: number;
  category: string;
  condition: string;
  location: string;
  shipping: string;
  image: string;
  sellerName: string;
  sellerEmail: string;
  inquiryCount: number;
  savedCount: number;
  postedAt: string;
}

interface AdminInquiryRow {
  id: string;
  listingId: string;
  listingTitle: string;
  senderName: string;
  senderEmail: string;
  message: string;
  sentAt: string;
}

interface AdminOverviewPayload {
  metrics: AdminMetrics;
  categories: AdminCategoryStat[];
  users: AdminUserRow[];
  listings: AdminListingRow[];
  inquiries: AdminInquiryRow[];
}

type AdminTab = "listings" | "users" | "inquiries";

export function AdminConsoleView() {
  const [token, setToken] = useState<string>("");
  const [authError, setAuthError] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);

  const [data, setData] = useState<AdminOverviewPayload | null>(null);
  const [loading, setLoading] = useState(false);
  const [actionError, setActionError] = useState("");

  const [section,setSection]=useState<Section>("craft")
  const [revision,bump]=useState(0)
  const [tab, setTab] = useState<AdminTab>("listings");
  const [query, setQuery] = useState("");
  const [confirmKey, setConfirmKey] = useState<string | null>(null);
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [exporting, setExporting] = useState<string | null>(null);

  const fetchOverview=useCallback(async (uid:string)=>{
    setLoading(true)
    setActionError("")
    try {
      const {auth,db}=await firebase()
      if(!auth.currentUser || auth.currentUser.uid!==uid)return
      const result=await overview(db)
      if(auth.currentUser?.uid!==uid)return
      await account(db,auth.currentUser)
      setData(result as unknown as AdminOverviewPayload)
      bump(v=>v+1)
      setToken(uid)
      setAuthError("")
    } catch {
      setData(null)
      setAuthError("Sign in with the Buildmates owner Google account.")
    } finally{setLoading(false);setLoggingIn(false)}
  },[])
  useEffect(()=>{
    let stop:(()=>void)|undefined,active=true
    void firebase().then(({auth})=>{
      if(!active)return
      stop=onAuthStateChanged(auth,user=>{
        setData(null)
        setToken("")
        if(user)void fetchOverview(user.uid)
      })
    })
    return ()=>{active=false;stop?.()}
  },[fetchOverview])

  async function googleSignIn(e:React.FormEvent<HTMLFormElement>){
    e.preventDefault()
    setLoggingIn(true)
    try{
      const {auth}=await firebase()
      const result=await signInWithPopup(auth,new GoogleAuthProvider())
      await fetchOverview(result.user.uid)
    }catch{setAuthError("Allow the Google sign-in window and retry.")}
    finally{setLoggingIn(false)}
  }
  async function handleSignOut(){
    await signOut((await firebase()).auth)
    setData(null)
    setToken("")
    setConfirmKey(null)
  }

  async function handleDeleteListing(id: string) {
    if (!token) return;
    setBusyKey(`listing:${id}`);
    setActionError("");
    try {
      await remove((await firebase()).db,id)
      setConfirmKey(null);
      await fetchOverview(token);
    } catch {
      setActionError("Failed to reach backend while deleting listing.");
    } finally {
      setBusyKey(null);
    }
  }

  async function handleDeleteUser(id: string) {
    if (!token) return;
    setBusyKey(`user:${id}`);
    setActionError("");
    try {
      const {auth,db}=await firebase()
      if(id===auth.currentUser?.uid){setActionError("The owner cannot block their own account.");return}
      const ref=doc(db,'blocked',id)
      if(data?.users.find(u=>u.id===id)?.blocked)await deleteDoc(ref)
      else await setDoc(ref,{created:serverTimestamp()})
      setConfirmKey(null);
      await fetchOverview(token);
    } catch {
      setActionError("Failed to reach backend while updating user.");
    } finally {
      setBusyKey(null);
    }
  }

  async function handleExport(
    type: "users" | "listings" | "inquiries",
    format: "csv" | "json"
  ) {
    if (!token) return;
    const key = `${type}:${format}`;
    setExporting(key);
    setActionError("");
    try {
      if(!data)return
      const records=data[type].map(entry=>Object.fromEntries(Object.entries(entry).filter(([k])=>k!=="image" && k!=="created")))
      const columns=Object.keys(records[0]||{})
      const quote=(x:unknown)=>{
        const text=String(x??"")
        return '"'+(/^[=+@\-\t\r]/.test(text)?"'":"")+text.replaceAll('"','""')+'"'
      }
      const csv=[columns.join(','),...records.map(r=>columns.map(k=>quote(r[k])).join(','))].join('\r\n')
      const blob=new Blob([format==='csv'?csv:JSON.stringify(records,null,2)],{type:format==='csv'?'text/csv':'application/json'})
      const filename='buildmates-'+type+'-'+new Date().toISOString().slice(0,10)+'.'+format
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch {
      setActionError("Could not download export.");
    } finally {
      setExporting(null);
    }
  }

  const normalizedQuery = query.trim().toLowerCase();

  const filteredListings = useMemo(() => {
    const items = data?.listings ?? [];
    if (!normalizedQuery) return items;
    return items.filter(
      (item) =>
        item.title.toLowerCase().includes(normalizedQuery) ||
        item.category.toLowerCase().includes(normalizedQuery) ||
        item.sellerName.toLowerCase().includes(normalizedQuery) ||
        item.sellerEmail.toLowerCase().includes(normalizedQuery) ||
        item.location.toLowerCase().includes(normalizedQuery)
    );
  }, [data?.listings, normalizedQuery]);

  const filteredUsers = useMemo(() => {
    const items = data?.users ?? [];
    if (!normalizedQuery) return items;
    return items.filter(
      (u) =>
        u.name.toLowerCase().includes(normalizedQuery) ||
        u.email.toLowerCase().includes(normalizedQuery) ||
        u.city.toLowerCase().includes(normalizedQuery) ||
        u.referralCode.toLowerCase().includes(normalizedQuery)
    );
  }, [data?.users, normalizedQuery]);

  const filteredInquiries = useMemo(() => {
    const items = data?.inquiries ?? [];
    if (!normalizedQuery) return items;
    return items.filter(
      (iq) =>
        iq.listingTitle.toLowerCase().includes(normalizedQuery) ||
        iq.senderName.toLowerCase().includes(normalizedQuery) ||
        iq.senderEmail.toLowerCase().includes(normalizedQuery) ||
        iq.message.toLowerCase().includes(normalizedQuery)
    );
  }, [data?.inquiries, normalizedQuery]);

  if (!token || !data) {
    return (
      <section className="mx-auto flex min-h-screen w-full max-w-md items-center px-5 pt-24 pb-16">
        <div className="w-full border border-[#DDE6E0] bg-white p-6 sm:p-8">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#0F7B4F]">
            BUILDMATES Control
          </p>
          <h1 className="mt-1.5 text-2xl font-semibold tracking-[-0.02em] text-[#102018]">
            Admin Sign In
          </h1>
          <p className="mt-2 text-sm text-[#455A4F]">
            Manage Craft, events, job posts, discussions and members with the owner Google account.
          </p>

          <form onSubmit={googleSignIn} className="mt-6 space-y-4">
            {authError && (
              <p className="text-xs font-medium text-[#B42318]">{authError}</p>
            )}

            <button
              type="submit"
              disabled={loggingIn}
              className="inline-flex h-11 w-full items-center justify-center rounded-full bg-[#102018] px-5 text-sm font-semibold text-white cursor-pointer disabled:opacity-60"
            >
              {loggingIn ? "Verifying..." : "Sign in with Google"}
            </button>
          </form>
        </div>
      </section>
    );
  }

  const maxCatCount = Math.max(
    1,
    ...data.categories.map((c) => c.count)
  );

  return (
    <section className="mx-auto w-full max-w-6xl px-5 pt-20 pb-16 sm:px-8">
      {/* Top Bar */}
      <div className="flex flex-col gap-4 border-b border-[#DDE6E0] pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#0F7B4F]">
            Buildmates · Hyderabad
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-[-0.02em] text-[#102018] sm:text-3xl">
            Admin dashboard
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              void fetchOverview(token);
            }}
            disabled={loading}
            className="inline-flex h-9 items-center rounded-full border border-[#DDE6E0] bg-white px-4 text-xs font-semibold text-[#102018] cursor-pointer disabled:opacity-60"
          >
            {loading ? "Refreshing..." : "Refresh"}
          </button>
          <Link
            href="/craft"
            className="inline-flex h-9 items-center gap-1 rounded-full border border-[#DDE6E0] bg-white px-4 text-xs font-semibold text-[#102018]"
          >
            Craft
            <ArrowRightIcon className="h-3.5 w-3.5" />
          </Link>
          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex h-9 items-center rounded-full border border-[#DDE6E0] bg-white px-4 text-xs font-semibold text-[#455A4F] cursor-pointer hover:text-[#102018]"
          >
            Sign out
          </button>
        </div>
      </div>

      {actionError && (
        <div className="mt-4 border border-[#FECDCA] bg-[#FEF3F2] px-4 py-2.5 text-xs font-medium text-[#B42318]">
          {actionError}
        </div>
      )}

      <BoardModeration people={data.users} section={section} listings={data.listings.length} members={data.users.length} refresh={revision}
        select={value=>{setSection(value);setTab(value==='members'?'users':'listings');setQuery('');setConfirmKey(null)}}/>
      {section==='craft'&&<>
      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="border border-[#DDE6E0] bg-white p-4">
          <p className="text-xs font-medium text-[#455A4F]">Builders</p>
          <p className="mt-1 text-2xl font-semibold tabular-nums text-[#102018]">
            {data.metrics.totalUsers}
          </p>
          <p className="mt-1 text-[11px] text-[#0F7B4F]">
            +{data.metrics.newUsers7d} last 7d · {data.metrics.referredUsers}{" "}
            referred
          </p>
        </div>
        <div className="border border-[#DDE6E0] bg-white p-4">
          <p className="text-xs font-medium text-[#455A4F]">Active Listings</p>
          <p className="mt-1 text-2xl font-semibold tabular-nums text-[#102018]">
            {data.metrics.totalListings}
          </p>
          <p className="mt-1 text-[11px] text-[#455A4F]">
            {formatInr(data.metrics.totalValueInr)} listed value
          </p>
        </div>
        <div className="border border-[#DDE6E0] bg-white p-4">
          <p className="text-xs font-medium text-[#455A4F]">Buyer Inquiries</p>
          <p className="mt-1 text-2xl font-semibold tabular-nums text-[#102018]">
            {data.metrics.totalInquiries}
          </p>
          <p className="mt-1 text-[11px] text-[#455A4F]">
            Across craft listings
          </p>
        </div>
        <div className="border border-[#DDE6E0] bg-white p-4">
          <p className="text-xs font-medium text-[#455A4F]">Saved Items</p>
          <p className="mt-1 text-2xl font-semibold tabular-nums text-[#102018]">
            {data.metrics.totalSaved}
          </p>
          <p className="mt-1 text-[11px] text-[#455A4F]">Builder bookmarks</p>
        </div>
      </div>

      {/* Category Breakdown + Exports */}
      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        <div className="border border-[#DDE6E0] bg-white p-5 lg:col-span-2">
          <h2 className="text-sm font-semibold text-[#102018]">
            Listings by Category
          </h2>
          {data.categories.length === 0 ? (
            <p className="mt-3 text-xs text-[#455A4F]">No listings yet.</p>
          ) : (
            <div className="mt-4 space-y-2.5">
              {data.categories.map((cat) => (
                <div key={cat.category} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-[#102018]">
                      {cat.category}
                    </span>
                    <span className="tabular-nums text-[#455A4F]">
                      {cat.count} items · {formatInr(cat.totalValue)}
                    </span>
                  </div>
                  <div className="h-2 w-full bg-[#EDF2EF]">
                    <div
                      className="h-full bg-[#0F7B4F]"
                      style={{
                        width: `${Math.max(
                          6,
                          Math.round((cat.count / maxCatCount) * 100)
                        )}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="border border-[#DDE6E0] bg-white p-5">
          <h2 className="text-sm font-semibold text-[#102018]">Export Data</h2>
          <p className="mt-1 text-xs text-[#455A4F]">
            Download live PostgreSQL snapshots for reporting.
          </p>
          <div className="mt-4 space-y-2.5">
            {(["users", "listings", "inquiries"] as const).map((kind) => (
              <div
                key={kind}
                className="flex items-center justify-between border border-[#EDF2EF] bg-[#F7FAF8] px-3 py-2"
              >
                <span className="text-xs font-semibold capitalize text-[#102018]">
                  {kind}
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => void handleExport(kind, "csv")}
                    disabled={exporting === `${kind}:csv`}
                    className="border border-[#DDE6E0] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#102018] cursor-pointer disabled:opacity-50"
                  >
                    {exporting === `${kind}:csv` ? "..." : "CSV"}
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleExport(kind, "json")}
                    disabled={exporting === `${kind}:json`}
                    className="border border-[#DDE6E0] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#455A4F] cursor-pointer disabled:opacity-50"
                  >
                    {exporting === `${kind}:json` ? "..." : "JSON"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      </>}
      {(section==='craft'||section==='members')&&<>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        {section==='members'?<h2 className="text-xl font-semibold">Members</h2>:
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setTab("listings")}
            className={`h-9 rounded-full px-4 text-xs font-semibold cursor-pointer ${
              tab === "listings"
                ? "bg-[#102018] text-white"
                : "border border-[#DDE6E0] bg-white text-[#455A4F]"
            }`}
          >
            Listings ({data.listings.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("inquiries")}
            className={`h-9 rounded-full px-4 text-xs font-semibold cursor-pointer ${
              tab === "inquiries"
                ? "bg-[#102018] text-white"
                : "border border-[#DDE6E0] bg-white text-[#455A4F]"
            }`}
          >
            Inquiries ({data.inquiries.length})
          </button>
        </div>}

        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={`Filter ${tab}...`}
          aria-label={`Filter ${tab}`}
          className="h-9 w-full border border-[#DDE6E0] bg-white px-3 text-xs text-[#102018] outline-none focus:border-[#102018] sm:w-64"
        />
      </div>

      {/* Moderation Tables */}
      <div className="mt-4 border border-[#DDE6E0] bg-white">
        {tab === "listings" && (
          <div className="divide-y divide-[#EDF2EF]">
            {filteredListings.length === 0 ? (
              <p className="p-6 text-center text-xs text-[#455A4F]">
                No listings match this filter.
              </p>
            ) : (
              filteredListings.map((item) => {
                const cKey = `listing:${item.id}`;
                return (
                  <div
                    key={item.id}
                    className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <Image
                        src={item.image}
                        alt={item.title}
                        width={48}
                        height={48}
                        unoptimized
                        className="h-12 w-12 shrink-0 border border-[#DDE6E0] bg-[#F7FAF8] object-contain"
                      />
                      <div className="min-w-0">
                        <Link
                          href={`/craft/${item.id}`}
                          className="block truncate text-sm font-semibold text-[#102018] hover:underline"
                        >
                          {item.title}
                        </Link>
                        <p className="mt-0.5 truncate text-xs text-[#455A4F]">
                          {formatInr(item.price)} · {item.category} ·{" "}
                          {item.condition} · {item.sellerName} (
                          {item.sellerEmail})
                        </p>
                        <p className="mt-0.5 text-[11px] text-[#667B70]">
                          {item.inquiryCount} inquiries · {item.savedCount}{" "}
                          saved · {item.postedAt}
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      {confirmKey === cKey ? (
                        <>
                          <button
                            type="button"
                            disabled={busyKey === cKey}
                            onClick={() => void handleDeleteListing(item.id)}
                            className="border border-[#B42318] bg-[#B42318] px-3 py-1.5 text-xs font-semibold text-white cursor-pointer disabled:opacity-50"
                          >
                            {busyKey === cKey ? "Removing..." : "Confirm"}
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmKey(null)}
                            className="border border-[#DDE6E0] bg-white px-3 py-1.5 text-xs font-medium text-[#455A4F] cursor-pointer"
                          >
                            Cancel
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmKey(cKey)}
                          className="border border-[#DDE6E0] bg-white px-3 py-1.5 text-xs font-semibold text-[#B42318] cursor-pointer hover:border-[#B42318]"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}

        {tab === "users" && (
          <div className="divide-y divide-[#EDF2EF]">
            {filteredUsers.length === 0 ? (
              <p className="p-6 text-center text-xs text-[#455A4F]">
                No users match this filter.
              </p>
            ) : (
              filteredUsers.map((u) => {
                const cKey = `user:${u.id}`;
                return (
                  <div
                    key={u.id}
                    className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[#102018]">
                        {u.name}{" "}
                        <span className="font-normal text-xs text-[#455A4F]">
                          ({u.email})
                        </span>
                      </p>
                      <p className="mt-0.5 text-xs text-[#455A4F]">
                        {u.city} ·{" "}
                        <span className="font-mono text-[#102018]">
                          share.buildmates.in/{u.referralCode || "—"}
                        </span>{" "}
                        · {u.referralCount} referred · {u.listingsCount}{" "}
                        listings
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#667B70]">
                        Joined {u.joinedAt}
                        {u.referredByName
                          ? ` · Referred by ${u.referredByName}`
                          : ""}
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      {confirmKey === cKey ? (
                        <>
                          <button
                            type="button"
                            disabled={busyKey === cKey}
                            onClick={() => void handleDeleteUser(u.id)}
                            className="border border-[#B42318] bg-[#B42318] px-3 py-1.5 text-xs font-semibold text-white cursor-pointer disabled:opacity-50"
                          >
                            {busyKey === cKey ? "Updating..." : "Confirm"}
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmKey(null)}
                            className="border border-[#DDE6E0] bg-white px-3 py-1.5 text-xs font-medium text-[#455A4F] cursor-pointer"
                          >
                            Cancel
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmKey(cKey)}
                          className="border border-[#DDE6E0] bg-white px-3 py-1.5 text-xs font-semibold text-[#B42318] cursor-pointer hover:border-[#B42318]"
                        >
                          {u.blocked?"Unblock user":"Block user"}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}

        {tab === "inquiries" && (
          <div className="divide-y divide-[#EDF2EF]">
            {filteredInquiries.length === 0 ? (
              <p className="p-6 text-center text-xs text-[#455A4F]">
                No inquiries match this filter.
              </p>
            ) : (
              filteredInquiries.map((iq) => (
                <div key={iq.id} className="p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Link
                      href={`/craft/${iq.listingId}`}
                      className="text-sm font-semibold text-[#102018] hover:underline"
                    >
                      {iq.listingTitle}
                    </Link>
                    <span className="text-[11px] text-[#667B70]">
                      {iq.sentAt}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[#0F7B4F]">
                    From {iq.senderName} ({iq.senderEmail})
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#455A4F]">
                    {iq.message}
                  </p>
                </div>
              ))
            )}
          </div>
        )}
      </div>
      </>}
    </section>
  );
}
