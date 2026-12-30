"use client"
import {useEffect,useRef,useState,type FormEvent,type ReactNode} from 'react'
import {collection,doc,getDoc,getDocs,serverTimestamp,updateDoc,writeBatch} from 'firebase/firestore/lite'
import {firebase} from '@/lib/firebase'

export const labels={events:'Events',jobs:'Job finder',discussions:'Discussions'}
export type Board=keyof typeof labels
export const singular={events:'event',jobs:'job',discussions:'discussion'}
export type Post={id:string,board:Board,name:string,title:string,body:string,tag:string,company:string,
 place:string,start:number,total:number,hidden:boolean,created:number,minutes:number,link:string}
const categories={
 events:['Workshop','Meetup','Hackathon','Buildathon','Faculty development','Student development','Other'],
 jobs:['Full-time','Part-time','Internship','Contract','Freelance','Other'],
 discussions:['Hardware','Software','Physical AI','Design','Manufacturing','Careers','Looking for teammates','General']
}
export const date=(t:number)=>new Date(t).toLocaleString('en-IN',{dateStyle:'medium',timeStyle:'short',timeZone:'Asia/Kolkata'})
export const secondary='bm-secondary'
export const primary='bm-primary'
const field='bm-field'
const local=(t:number)=>new Date(t+19800000).toISOString().slice(0,16)
const path=(p:Post)=>'boardPosts/'+p.id

function Panel({title,close,busy,children}:{title:string,close:()=>void,busy:boolean,children:ReactNode}){
 const ref=useRef<HTMLDialogElement>(null)
 useEffect(()=>{
  const dialog=ref.current!
  dialog.showModal()
  return ()=>dialog.close()
 },[])
 return <dialog ref={ref} aria-label={title} onCancel={e=>{e.preventDefault();if(!busy)close()}}
   className="bm-dialog fixed inset-0 m-auto max-h-[90dvh] w-[min(94vw,640px)] overflow-auto rounded-2xl bg-white p-5 text-[#102018] shadow-xl backdrop:bg-[#102018]/50 sm:p-7">
  <div className="mb-5 flex items-center justify-between gap-4">
   <h2 className="text-xl font-semibold">{title}</h2>
   <button className={secondary} disabled={busy} onClick={close}>Close</button>
  </div>{children}
 </dialog>
}
type Actions={close:()=>void,done:(message:string)=>void}
export function PostEditor({board,post,close,done}:{board:Board,post?:Post}&Actions){
 const [busy,setBusy]=useState(false),[error,setError]=useState('')
 const events=board==='events',jobs=board==='jobs'
 const noun=singular[board]
 async function save(e:FormEvent<HTMLFormElement>){
  e.preventDefault()
  if(busy)return
  const form=new FormData(e.currentTarget)
  const read=(key:string)=>String(form.get(key)||'').trim()
  const title=read('title'),body=read('body'),place=read('place'),company=read('company'),link=read('link')
  if(!title||!body||((jobs||events)&&!place)||(jobs&&!company))return setError('Fill in all required fields.')
  if(link){
   try{const u=new URL(link);if(!link.startsWith('https://')||u.username||u.password)throw Error()}
   catch{return setError('Enter a valid HTTPS link without login details.')}
  }
  const start=events?Date.parse(read('start')+'+05:30'):0
  if(events&&(!Number.isFinite(start)||(start<=Date.now()&&post?.start!==start)))return setError('Choose a future start time in India.')
  const details={title,body,place,company,link,start,minutes:events?Number(read('minutes')):60,tag:read('tag')}
  setBusy(true);setError('')
  try{
   const {db,auth}=await firebase()
   if(post)await updateDoc(doc(db,path(post)),details)
   else{
    const token=await auth.currentUser?.getIdToken()
    const r=await fetch('/api/board?board='+board,{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},
      body:JSON.stringify({...details,action:'create',start:read('start')})})
    if(!r.ok){setError((await r.json()).error||'Could not publish.');return}
   }
   done(post?'Changes saved.':'Published.')
  }catch{setError('Could not save this post. Check your connection and refresh.')}
  finally{setBusy(false)}
 }
 return <Panel title={(post?'Edit ':'Create ')+noun} busy={busy} close={close}>
  <form className="grid gap-4 text-sm font-medium" onSubmit={save}>
   <label>{events?'Event name':jobs?'Job title':'Discussion title'}<input name="title" required maxLength={120} className={field} defaultValue={post?.title}/></label>
   {jobs&&<label>Company<input name="company" required maxLength={100} className={field} defaultValue={post?.company}/></label>}
   <label>{events?'Format':jobs?'Job type':'Topic'}<select name="tag" className={field} defaultValue={post?.tag}>
    {Array.from(new Set([...categories[board],...(post?[post.tag]:[])])).map(tag=><option key={tag}>{tag}</option>)}
   </select></label>
   {events&&<div className="bm-when grid gap-3 sm:grid-cols-[2fr_1fr]">
    <label className="min-w-0">Start (IST)<input className={field} name="start" type="datetime-local" required defaultValue={post?local(post.start):''}/></label>
    <label>Duration (minutes)<input className={field} name="minutes" type="number" min={1} max={10080} required defaultValue={post?.minutes??60}/></label>
   </div>}
   {(jobs||events)&&<label>{jobs?'Location or remote':'Venue or online platform'}<input name="place" required maxLength={100} className={field} defaultValue={post?.place}/></label>}
   <label>{jobs?'Role and how to apply':'Details'}<textarea name="body" required maxLength={2400} rows={4} className={field} defaultValue={post?.body}/></label>
   <label>{events?'Registration or Google Meet':jobs?'Job':'Resource'} link (optional)<input type="url" name="link" maxLength={500} placeholder="https://" className={field} defaultValue={post?.link}/></label>
   {post&&events&&<p className="text-xs text-[#455A4F]">Existing registrations stay in place. Send a separate update if the event changes.</p>}
   {error&&<p role="alert" className="text-red-800">{error}</p>}
   <div className="flex justify-end gap-2"><button type="button" disabled={busy} onClick={close} className={secondary}>Cancel</button>
   <button disabled={busy} className={primary}>{busy?'Saving…':post?'Save changes':'Publish '+noun}</button></div>
  </form>
 </Panel>
}

export function DeletePost({post,close,done}:{post:Post}&Actions){
 const [busy,setBusy]=useState(false),[error,setError]=useState('')
 async function remove(){
  setBusy(true)
  try{
   const {db}=await firebase(),ref=doc(db,path(post)),batch=writeBatch(db)
   const jobs=post.board==='jobs'
   const refs=await getDocs(collection(ref,jobs?'noteIds':'responses'))
   refs.forEach(row=>{
    batch.delete(row.ref)
    if(jobs)batch.delete(doc(ref,'responses',row.id))
   })
   batch.delete(ref)
   await batch.commit()
   done('Post deleted.')
  }catch{setError('Could not delete this post. Refresh and try again.')}
  finally{setBusy(false)}
 }
 return <Panel title={'Delete '+singular[post.board]+'?'} busy={busy} close={close}>
  <p className="font-semibold wrap-anywhere">{post.title}</p>
  <p className="my-4 text-sm">This permanently deletes the post and all {post.board==='events'?'registrations and updates':post.board==='jobs'?'private referrals':'replies'}. Choose Hide instead to keep them.{post.board==='events'?' Notify attendees before deleting.':''}</p>
  {error&&<p role="alert">{error}</p>}
  <div className="flex justify-end gap-2"><button disabled={busy} className={secondary} onClick={close}>Cancel</button>
  <button disabled={busy} className="bm-danger" onClick={remove}>{busy?'Deleting…':'Delete permanently'}</button></div>
 </Panel>
}

type Registrant={id:string,name:string,email:string,registered:number,sent?:number}
type Member={id:string,email:string}
const templates=['Confirmation','Reminder','Schedule change','Cancellation']
function template(post:Post,kind:string){
 const intro:Record<string,string>={
  Confirmation:'Your RSVP is confirmed for ',
  Reminder:'A reminder about ',
  'Schedule change':'Please note the updated schedule for ',
  Cancellation:'This event has been cancelled. '
 }
 return [intro[kind]+post.title,kind==='Cancellation'?'':date(post.start)+' IST · '+post.minutes+' minutes',
   kind==='Cancellation'?'':post.place,kind==='Cancellation'?'':post.link,'Buildmates Hyderabad'].filter(Boolean).join('\n')
}
function exportList(rows:Registrant[]){
 function cell(value:string){
   return '"'+(/^[\s=+@-]/.test(value)?"'":'')+value.replaceAll('"','""')+'"'
 }
 const csv=['Name,Email,Registered (IST),Last update (IST)',...rows.map(r=>[r.name,r.email,date(r.registered),r.sent?date(r.sent):''].map(cell).join(','))].join('\r\n')
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob(['\uFEFF'+csv],{type:'text/csv;charset=utf-8'}))
 a.download='buildmates-registrations.csv'
 a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
export function Registrations({post,people,close}:{post:Post,people:Member[],close:()=>void}){
 const [review,setReview]=useState(false)
 const [rows,setRows]=useState<Registrant[]>([]),[selected,select]=useState<string[]>([])
 const [kind,setKind]=useState(templates[0]),[message,setMessage]=useState(template(post,templates[0]))
 const [busy,setBusy]=useState(false),[status,setStatus]=useState('Loading registrations…')
 const [version,reload]=useState(0)
 const [filter,setFilter]=useState('')
 const url='https://buildmates.in/events#'+post.id
 useEffect(()=>{
   let live=true
   async function load(){
     const {db}=await firebase()
     const snapshot=await getDocs(collection(db,path(post),'responses'))
     const emails=new Map(people.map(p=>[p.id,p.email]))
     await Promise.all(snapshot.docs.filter(d=>!emails.has(d.id)).map(async d=>{
       const member=await getDoc(doc(db,'profiles',d.id))
       if(member.exists())emails.set(d.id,member.data().email)
     }))
     const result=snapshot.docs.map(d=>{
       const data=d.data()
       return {id:d.id,name:data.name,email:emails.get(data.owner)||'',registered:data.created.toMillis(),sent:data.sentAt?.toMillis()}
     }).sort((a,b)=>b.registered-a.registered)
     if(live){setRows(result);select([]);setStatus(result.length?'':'No registrations yet.')}
   }
   void load().catch(()=>{if(live)setStatus('Could not load registrations. Please retry.')})
   return ()=>{live=false}
 },[post.id,version,people])
 const chosen=rows.filter(row=>selected.includes(row.id))
 const shown=rows.filter(r=>(r.name+' '+r.email).toLowerCase().includes(filter.toLowerCase().trim()))
 const all=shown.length>0&&shown.every(r=>selected.includes(r.id))
 const recipients=chosen.map(r=>r.email).filter(e=>/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+$/.test(e))
 const subject='Buildmates · '+kind+' · '+post.title
 const canEmail=chosen.length>0&&chosen.length===recipients.length
 async function send(){
   if(!chosen.length||!message.trim()||busy)return
   if(!review)return
   setReview(false)
   setBusy(true)
   try{
     const {db}=await firebase()
     const batch=writeBatch(db)
     for(const r of chosen)batch.update(doc(db,path(post),'responses',r.id),{notice:message.trim(),sentAt:serverTimestamp()})
     await batch.commit()
     setRows(items=>items.map(r=>selected.includes(r.id)?{...r,sent:Date.now()}:r))
     setStatus('Update posted for '+chosen.length+' registered member(s).')
     select([])
   }catch{setStatus('Could not send. Refresh the list and check that everyone is still registered.')}
   finally{setBusy(false)}
 }
 function email(){
    const query=new URLSearchParams({view:'cm',fs:'1',bcc:recipients.join(','),su:subject,body:message.trim()+'\n\n'+url})
    if(query.toString().length>6000){setStatus('Select fewer recipients or shorten the message.');return}
    window.open('https://mail.google.com/mail/?'+query.toString(),'_blank','noopener,noreferrer')
 }
 return <Panel title="Event registrations" busy={busy} close={close}>
  <h3 className="font-semibold wrap-anywhere">{post.title}</h3>
  <p className="mt-1 text-sm text-[#455A4F]">{date(post.start)} IST · {rows.length} registered</p>
  {!review&&<div className="my-4 flex flex-wrap gap-2">
   <button className={secondary} disabled={busy} onClick={()=>{setStatus('Loading…');reload(v=>v+1)}}>Refresh list</button>
   <button className={secondary} disabled={!rows.length} onClick={()=>exportList(rows)}>Download CSV</button>
   {!post.hidden&&<button className={secondary} onClick={async()=>{
    try{await navigator.clipboard.writeText(url);setStatus('RSVP link copied.')}catch{window.prompt('Copy RSVP link',url)}
   }}>Copy RSVP link</button>}
  </div>}
  <p role="status" className="mb-2 text-sm font-medium text-[#0F714F]">{status}</p>
  {review&&<div className="bm-review">
   <strong>Send to {chosen.length} {chosen.length===1?'registrant':'registrants'}?</strong>
   <p className="bm-help">{chosen.map(row=>row.name).join(', ')}</p>
   <p style={{whiteSpace:'pre-wrap'}}>{message.trim()}</p>
   <p className="bm-help">This replaces the selected registrants’ last update on the event page. No email will be sent.</p>
   <div className="flex flex-wrap gap-2"><button className={secondary} onClick={()=>setReview(false)}>Back</button>
   <button className={primary} onClick={send}>Confirm and send</button></div>
  </div>}
  {!review&&rows.length>0&&<>
   <input aria-label="Find a registrant" type="search" className={field} placeholder="Find by name or email" value={filter} onChange={e=>setFilter(e.target.value)}/>
   <label className="my-3 flex items-center gap-2 text-sm font-medium"><input disabled={busy} type="checkbox" checked={all} onChange={()=>select(all?selected.filter(id=>!shown.some(r=>r.id===id)):Array.from(new Set([...selected,...shown.map(r=>r.id)])))}/> Select visible · {chosen.length} selected</label>
   <div className="bm-registrants max-h-52 overflow-auto rounded-lg border border-[#DDE6E0]">
    {shown.map(r=><label key={r.id} className="flex cursor-pointer items-center gap-3 border-b border-[#DDE6E0] p-3 text-sm last:border-b-0">
     <input type="checkbox" disabled={busy} checked={selected.includes(r.id)} onChange={()=>select(selected.includes(r.id)?selected.filter(id=>id!==r.id):[...selected,r.id])}/>
     <span className="min-w-0 wrap-anywhere"><strong>{r.name}</strong> · {r.email||'Email unavailable'}<br/>
      <small>Registered {date(r.registered)} IST{r.sent?' · Updated '+date(r.sent)+' IST':''}</small></span>
    </label>)}
   </div>
   <label className="mt-4 block text-sm font-medium">Message type<select className={field} value={kind} onChange={e=>{setKind(e.target.value);setMessage(template(post,e.target.value))}}>
     {templates.map(t=><option key={t}>{t}</option>)}
   </select></label>
   <label className="mt-3 block text-sm font-medium">Message<textarea rows={5} className={field} maxLength={1200} value={message} onChange={e=>setMessage(e.target.value)}/></label>
   <p className="bm-help my-3 text-xs text-[#455A4F]">{post.hidden?'Restore the event to post updates on its page.':'Selected members see the latest update on the event page. Keep private information out of event updates.'} Gmail opens a draft with recipients in BCC. Review and send it there.</p>
   <div className="flex flex-wrap gap-2">
    <button disabled={post.hidden||!chosen.length||!message.trim()||busy} className={primary} onClick={()=>setReview(true)}>{busy?'Sending…':'Send on Buildmates'}</button>
    <button disabled={!canEmail||!message.trim()||busy} className={secondary} onClick={email}>Compose in Gmail ↗</button>
   </div>
  </>}
 </Panel>
}
