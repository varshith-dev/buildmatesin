"use client";

import Image from "next/image";
import Link from "next/link";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { formatInr } from "@/lib/craftData";
import { ArrowRightIcon } from "./Icons";

const API_BASE =
  process.env.NEXT_PUBLIC_CRAFT_API_URL?.replace(/\/$/, "") ?? "";
const API_URL = API_BASE ? `${API_BASE}/api` : "/api/backend";
const ADMIN_TOKEN_KEY = "buildmates_admin_token";
const CRAFT_TOKEN_KEY = "buildmates_craft_token";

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

function readToken(key: string): string {
  if (typeof window === "undefined") return "";
  try {
    return window.localStorage.getItem(key) ?? "";
  } catch {
    return "";
  }
}

export function AdminConsoleView() {
  const [token, setToken] = useState<string>("");
  const [passcode, setPasscode] = useState("");
  const [authError, setAuthError] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);

  const [data, setData] = useState<AdminOverviewPayload | null>(null);
  const [loading, setLoading] = useState(false);
  const [actionError, setActionError] = useState("");

  const [tab, setTab] = useState<AdminTab>("listings");
  const [query, setQuery] = useState("");
  const [confirmKey, setConfirmKey] = useState<string | null>(null);
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [exporting, setExporting] = useState<string | null>(null);

  const requestOverview = useCallback(async (authToken: string) => {
    try {
      const res = await fetch(`${API_URL}/admin/overview`, {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      if (res.status === 401 || res.status === 403) {
        return { ok: false as const, unauthorized: true, error: "" };
      }
      const payload = (await res.json()) as AdminOverviewPayload & {
        error?: string;
      };
      if (!res.ok || !payload.metrics) {
        return {
          ok: false as const,
          unauthorized: false,
          error: payload.error || "Could not load admin overview.",
        };
      }
      return { ok: true as const, payload };
    } catch {
      return {
        ok: false as const,
        unauthorized: false,
        error: "Could not reach backend server.",
      };
    }
  }, []);

  const fetchOverview = useCallback(
    async (authToken: string): Promise<boolean> => {
      if (!authToken) return false;
      setLoading(true);
      setActionError("");
      const result = await requestOverview(authToken);
      setLoading(false);
      if (result.ok) {
        setData(result.payload);
        return true;
      }
      if (result.unauthorized) {
        setData(null);
      } else if (result.error) {
        setActionError(result.error);
      }
      return false;
    },
    [requestOverview]
  );

  useEffect(() => {
    const savedAdmin = readToken(ADMIN_TOKEN_KEY);
    const savedCraft = readToken(CRAFT_TOKEN_KEY);
    const candidate = savedAdmin || savedCraft;
    if (!candidate) return;

    let active = true;
    void requestOverview(candidate).then((result) => {
      if (!active) return;
      if (result.ok) {
        setToken(candidate);
        setData(result.payload);
      } else {
        if (result.unauthorized && savedAdmin) {
          window.localStorage.removeItem(ADMIN_TOKEN_KEY);
        }
        if (result.error) {
          setActionError(result.error);
        }
      }
    });
    return () => {
      active = false;
    };
  }, [requestOverview]);

  async function handlePasscodeLogin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!passcode.trim()) {
      setAuthError("Enter admin passcode.");
      return;
    }
    setLoggingIn(true);
    setAuthError("");
    try {
      const res = await fetch(`${API_URL}/admin/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ passcode: passcode.trim() }),
      });
      const payload = (await res.json()) as { token?: string; error?: string };
      if (!res.ok || !payload.token) {
        setAuthError(payload.error || "Invalid admin passcode.");
        return;
      }
      window.localStorage.setItem(ADMIN_TOKEN_KEY, payload.token);
      setToken(payload.token);
      setPasscode("");
      await fetchOverview(payload.token);
    } catch {
      setAuthError("Could not reach backend server.");
    } finally {
      setLoggingIn(false);
    }
  }

  function handleSignOut() {
    if (typeof window !== "undefined") {
      window.localStorage.removeItem(ADMIN_TOKEN_KEY);
    }
    setToken("");
    setData(null);
    setConfirmKey(null);
  }

  async function handleDeleteListing(id: string) {
    if (!token) return;
    setBusyKey(`listing:${id}`);
    setActionError("");
    try {
      const res = await fetch(
        `${API_URL}/admin/listings/${encodeURIComponent(id)}`,
        {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      if (!res.ok) {
        const errData = (await res.json()) as { error?: string };
        setActionError(errData.error || "Failed to delete listing.");
        return;
      }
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
      const res = await fetch(
        `${API_URL}/admin/users/${encodeURIComponent(id)}`,
        {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      if (!res.ok) {
        const errData = (await res.json()) as { error?: string };
        setActionError(errData.error || "Failed to delete user.");
        return;
      }
      setConfirmKey(null);
      await fetchOverview(token);
    } catch {
      setActionError("Failed to reach backend while deleting user.");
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
      const res = await fetch(
        `${API_URL}/admin/export?type=${type}&format=${format}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (!res.ok) {
        setActionError("Failed to export data.");
        return;
      }
      const blob = await res.blob();
      const disp = res.headers.get("Content-Disposition") ?? "";
      const match = /filename="([^"]+)"/.exec(disp);
      const filename =
        match?.[1] ||
        `buildmates-${type}-${new Date().toISOString().slice(0, 10)}.${format}`;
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
            Monitor marketplace analytics, moderate listings &amp; users, and
            export records.
          </p>

          <form onSubmit={handlePasscodeLogin} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="admin-passcode"
                className="block text-xs font-semibold text-[#102018]"
              >
                Admin passcode
              </label>
              <input
                id="admin-passcode"
                type="password"
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                placeholder="Enter admin passcode"
                className="mt-1.5 h-11 w-full border border-[#DDE6E0] bg-[#F7FAF8] px-3.5 text-sm text-[#102018] outline-none focus:border-[#102018] focus:bg-white"
              />
            </div>

            {authError && (
              <p className="text-xs font-medium text-[#B42318]">{authError}</p>
            )}

            <button
              type="submit"
              disabled={loggingIn}
              className="inline-flex h-11 w-full items-center justify-center rounded-full bg-[#102018] px-5 text-sm font-semibold text-white cursor-pointer disabled:opacity-60"
            >
              {loggingIn ? "Verifying..." : "Open Admin Console"}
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
            BUILDMATES /2027/admin
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-[-0.02em] text-[#102018] sm:text-3xl">
            Platform Monitor &amp; Moderation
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

      {/* KPI Cards */}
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

      {/* Tabs + Search */}
      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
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
            onClick={() => setTab("users")}
            className={`h-9 rounded-full px-4 text-xs font-semibold cursor-pointer ${
              tab === "users"
                ? "bg-[#102018] text-white"
                : "border border-[#DDE6E0] bg-white text-[#455A4F]"
            }`}
          >
            Users ({data.users.length})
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
        </div>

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
                            {busyKey === cKey ? "Deleting..." : "Confirm"}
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
                          Delete user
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
    </section>
  );
}
