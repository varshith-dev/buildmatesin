"use client";
import {useEffect,useSyncExternalStore} from "react"
import {createUserWithEmailAndPassword,signInWithEmailAndPassword,signInWithPopup,GoogleAuthProvider,onAuthStateChanged,signOut} from 'firebase/auth'
import {doc,getDoc} from 'firebase/firestore/lite'
import {firebase} from './firebase'
import * as market from './market.mjs'
import type {CraftListing,CraftUser} from './craftData'
const CRAFT_PENDING_REF_KEY="buildmates_pending_ref"
export interface SellerInquiry {
  id: string;
  listingId: string;
  listingTitle: string;
  senderName: string;
  senderEmail: string;
  message: string;
  sentAt: string;
}

export interface ReferralEntry {
  name: string;
  joinedAt: string;
}

export interface ReferralSummary {
  referralCode: string;
  referralCount: number;
  referrals: ReferralEntry[];
}

function readRaw(key: string): string {
  if (typeof window === "undefined") return "";
  try {
    return window.localStorage.getItem(key) ?? "";
  } catch {
    return "";
  }
}

export function normalizeReferralCode(raw: string | null | undefined): string {
  if (!raw) return "";
  return raw
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9-]/g, "")
    .slice(0, 24);
}

export function getPendingReferralCode(): string {
  return normalizeReferralCode(readRaw(CRAFT_PENDING_REF_KEY));
}

export function setPendingReferralCode(code: string | null | undefined): void {
  if (typeof window === "undefined") return;
  const normalized = normalizeReferralCode(code);
  try {
    if (normalized) {
      window.localStorage.setItem(CRAFT_PENDING_REF_KEY, normalized);
    }
  } catch {
    // Ignore storage failures
  }
}

type Product=CraftListing & {seller:string}
type State={loadError?:boolean,user:CraftUser|null,listings:Product[],savedIds:string[],inquiries:SellerInquiry[],loading:boolean}
const empty:State={user:null,listings:[],savedIds:[],inquiries:[],loading:true}
let state=empty,started=false,signing=false,version=0
const listeners=new Set<()=>void>()
function subscribe(fn:()=>void){listeners.add(fn);return ()=>{listeners.delete(fn)}}
function emit(next:State){state=next;listeners.forEach(fn=>fn())}
type Options={name?:string,city?:string}
async function sync(options:Options={}){
 const seq=++version
 const {auth,db}=await firebase()
 const identity=auth.currentUser
 if(identity?.uid!==state.user?.id)emit({...empty,listings:state.listings.map(i=>({...i,isUserListing:false,sellerEmail:''}))})
 const user=identity?await market.account(db,identity,{...options,refCode:getPendingReferralCode()}) as CraftUser:null
 if(user)localStorage.removeItem(CRAFT_PENDING_REF_KEY)
 const [items,favorites,mail]=await Promise.all([
   market.rows(db,'products'),
   user?market.rows(db,'favorites','uid',user.id):[],
   user?market.inbox(db,user.id):[]
 ])
 if(seq!==version)return
 const listings=items.map(p=>market.listing(p,user?.id)) as unknown as Product[]
 emit({user,listings,savedIds:favorites.map(f=>f.product).filter(id=>listings.some(p=>p.id===id)),inquiries:mail as unknown as SellerInquiry[],loading:false})
}
function failed(){emit({...empty,loading:false,loadError:true})}
async function watch(){
 const {auth}=await firebase()
 onAuthStateChanged(auth,()=>{if(!signing)void sync().catch(failed)})
 window.addEventListener('focus',()=>{if(!signing)void sync().catch(()=>{})})
}
async function login(options:Options & {email?:string,password?:string,mode?:'register'|'login'|'google'}):Promise<{ok:boolean,error?:string}>{
 signing=true
 try{
   const {auth}=await firebase()
   if(options.mode==='google')await signInWithPopup(auth,new GoogleAuthProvider())
   else await (options.mode==='register'?createUserWithEmailAndPassword:signInWithEmailAndPassword)(auth,options.email!,options.password!)
   await sync(options)
   return {ok:true}
 }catch(e){
   const code=(e as {code:string}).code
   return {ok:false,error:code==='auth/email-already-in-use'?'Account exists. Sign in instead.':code==='auth/invalid-credential'?'Check your email and password.':code==='permission-denied'?'Account access is restricted.':'Sign-in failed. Check your connection and allow Google pop-ups.'}
 }finally{signing=false}
}
async function logout(){
 ++version
 emit({...empty,loading:false})
 await signOut((await firebase()).auth)
}
async function addListing(item:Omit<CraftListing,'id'|'postedAt'|'isUserListing'>){
 if(!state.user)throw Error('Sign in first.')
 const id=await market.publish((await firebase()).db,state.user,item)
 await sync()
 return id
}
async function removeListing(id:string){
 await market.remove((await firebase()).db,id)
 await sync()
}
async function toggleSaved(id:string){
 if(!state.user?.id){location.assign('/craft/login?next='+encodeURIComponent(location.pathname));return}
 await market.favorite((await firebase()).db,state.user.id,id,!state.savedIds.includes(id))
 await sync()
}
async function sendInquiry(id:string,message:string){
 const p=state.listings.find(i=>i.id===id)
 if(!p||!state.user)return {ok:false,error:'Please sign in first.'}
 if(p.isUserListing)return {ok:false,error:'This is your listing.'}
 try{await market.send((await firebase()).db,state.user,p,message);return {ok:true}}
 catch{return {ok:false,error:'Could not send your enquiry. Try again.'}}
}
async function fetchReferrals():Promise<ReferralSummary|null>{
 if(!state.user)return null
 return market.referrals((await firebase()).db,state.user) as Promise<ReferralSummary>
}
export async function contactEmail(id:string){
 return (await getDoc(doc((await firebase()).db,'contacts',id))).data()?.email||''
}
async function uploadPhoto(file:File){
 if(!file.type.startsWith('image/'))throw Error('Select a photo.')
 const bitmap=await createImageBitmap(file)
 try{
  const canvas=document.createElement('canvas')
  for(const size of [1200,960,720,480]){
    const scale=Math.min(1,size/Math.max(bitmap.width,bitmap.height))
    canvas.width=Math.max(1,Math.round(bitmap.width*scale))
    canvas.height=Math.max(1,Math.round(bitmap.height*scale))
    canvas.getContext('2d')!.drawImage(bitmap,0,0,canvas.width,canvas.height)
    const jpeg=canvas.toDataURL('image/jpeg',0.78)
    if(jpeg.length<=400000)return jpeg
  }
  throw Error('Please choose a smaller photo.')
 }finally{bitmap.close()}
}
export function useCraftStore(){
 const data=useSyncExternalStore(subscribe,()=>state,()=>empty)
 useEffect(()=>{if(!started){started=true;void watch().catch(failed)}},[])
 return {...data,usingBackend:true,login,logout,addListing,removeListing,toggleSaved,sendInquiry,fetchReferrals,uploadPhoto}
}
