"use client"
import {useEffect,useState} from 'react'
import {firebase} from '@/lib/firebase'

const labels={events:'Events',jobs:'Job finder',discussions:'Discussions'}
type Board=keyof typeof labels
export type Section=Board|'craft'|'members'
type Post={id:string,board:Board,name:string,title:string,body:string,tag:string,company:string,
 place:string,start:number,total:number,hidden:boolean,created:number,minutes:number}

async function request(change?:{id:string,hidden:boolean}){
  const {auth}=await firebase()
  const token=await auth.currentUser?.getIdToken()
  if(!token)throw Error('Sign in required')
  const result=await fetch('/api/owner',{method:change?'POST':'GET',cache:'no-store',redirect:'error',
    headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify(change)})
  if(!result.ok)throw Error('Request failed')
  return result.json()
}
const date=(t:number)=>new Date(t).toLocaleString('en-IN',{dateStyle:'medium',timeStyle:'short',timeZone:'Asia/Kolkata'})
export function BoardModeration({section,select,refresh,members,listings}:{
  section:Section,select:(value:Section)=>void,refresh:number,members:number,listings:number
}){
 const [posts,setPosts]=useState<Post[]|null>(null)
 const [error,setError]=useState(false)
 const [busy,setBusy]=useState('')
 const [filter,setFilter]=useState('')
 const [hiddenOnly,setHiddenOnly]=useState(false)
 useEffect(()=>{
   let active=true
   request().then(data=>{if(active){setPosts(data.posts);setError(false)}}).catch(()=>{if(active)setError(true)})
   return ()=>{active=false}
 },[refresh])
 async function moderate(p:Post){
   setBusy(p.id)
   try{
     await request({id:p.id,hidden:!p.hidden})
     setPosts(items=>items?.map(item=>item.id===p.id?{...item,hidden:!p.hidden}:item)??null)
     setError(false)
   }catch{setError(true)}finally{setBusy('')}
 }
 const board=section==='craft'||section==='members'?null:section
 const items=posts?.filter(p=>p.board===board)??[]
 const shown=items.filter(p=>(!hiddenOnly||p.hidden)&&[p.title,p.name,p.tag,p.body,p.company,p.place].join(' ').toLowerCase().includes(filter.trim().toLowerCase()))
 const tabs={craft:'Craft',...labels,members:'Members'}
 return <>
  <nav aria-label="Admin sections" className="mt-6 flex flex-wrap gap-2">
   {(Object.keys(tabs) as Section[]).map(key=><button key={key} aria-pressed={section===key}
    onClick={()=>{setFilter('');setHiddenOnly(false);select(key)}}
    className={'rounded-full border px-4 py-2 text-sm font-semibold cursor-pointer '+(key===section?'border-[#102018] bg-[#102018] text-white':'border-[#DDE6E0] bg-white text-[#455A4F]')}>
    {tabs[key]} <span className="ml-1 opacity-75">{key==='craft'?listings:key==='members'?members:posts?.filter(p=>p.board===key).length??'…'}</span>
   </button>)}
  </nav>
  {error&&<p role="alert" className="mt-5 text-red-800">Could not sync board posts. Refresh to retry.</p>}
  {board&&<div className="mt-6 border border-[#DDE6E0] bg-white p-5 sm:p-7">
   <div className="flex flex-wrap items-center justify-between gap-3">
    <div><h2 className="text-xl font-semibold">{labels[board]}</h2>
    <p className="mt-1 text-sm text-[#455A4F]">{items.length} posts · {items.filter(p=>p.hidden).length} hidden</p></div>
    <a href={'/'+board} className="rounded-full bg-[#0F714F] px-4 py-2 text-sm font-semibold text-white">Open {labels[board]} ↗</a>
   </div>
   <div className="my-5 flex flex-wrap items-center gap-4">
    <input value={filter} onChange={e=>setFilter(e.target.value)} type="search" aria-label="Search board posts" placeholder="Search posts or authors" className="min-w-0 flex-auto rounded-lg border border-[#DDE6E0] px-4 py-2 text-sm"/>
    <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={hiddenOnly} onChange={e=>setHiddenOnly(e.target.checked)}/>Hidden only</label>
   </div>
   {!shown.length&&<p className="border-t border-[#DDE6E0] py-10 text-center text-sm text-[#455A4F]">{!posts?'Loading posts…':items.length?'No matching posts.':'No posts yet.'}</p>}
   {shown.map(p=><article key={p.id} className="border-t border-[#DDE6E0] py-5">
    <div className="flex items-start justify-between gap-3">
     <div className="min-w-0 wrap-anywhere"><p className="text-xs text-[#455A4F]">{p.tag} · {p.name} · {date(p.created)} IST</p>
      <h3 className="my-2 font-semibold">{p.hidden?'Hidden · ':''}{p.title}</h3>
      {board==='events'&&<p className="text-sm text-[#0F714F]">{date(p.start)} IST · {p.minutes} min · {p.place} · {p.total} going</p>}
      {board==='jobs'&&<p className="text-sm text-[#0F714F]">{p.company} · {p.place}</p>}
      <p className="my-2 whitespace-pre-wrap text-sm">{p.body}</p>
      {!p.hidden&&<a href={'/'+board+'#'+p.id} className="text-sm underline">View post</a>}
     </div>
     <button disabled={!!busy} onClick={()=>void moderate(p)} className="cursor-pointer rounded-full border border-[#DDE6E0] px-4 py-2 text-sm font-semibold">{busy===p.id?'Saving…':p.hidden?'Restore':'Hide'}</button>
    </div>
   </article>)}
   <p className="border-t border-[#DDE6E0] pt-4 text-xs text-[#455A4F]">Hiding a post keeps its responses intact. {board==='jobs'?'Private notes stay between the sender and the job poster.':board==='events'?'Only the organiser can see the full attendee list.':''}</p>
  </div>}
 </>
}
