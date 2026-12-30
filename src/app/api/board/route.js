import {root,project} from '../community-db.js'
import {createRemoteJWKSet,jwtVerify} from "jose"
const keys=createRemoteJWKSet(new URL("https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com"))
import {firestore,create,remove,attendance} from './firestore.js'
import { randomUUID } from 'node:crypto'

const boards = ['jobs','events','discussions']
const json = (data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'private, no-store','Vary':'Authorization'}})
const fail=(message,status=400)=>json({error:message},status)
async function member(req){
  const authorization=req.headers.get('authorization')
  if(!authorization?.startsWith('Bearer '))return null
  let uid
  try{
    const {payload}=await jwtVerify(authorization.slice(7),keys,{issuer:'https://securetoken.google.com/'+project,audience:project,algorithms:['RS256'],requiredClaims:['exp','sub','iat']})
    uid=payload.sub
  }catch{return null}
  const r=await fetch('https://firestore.googleapis.com/v1/'+root+'/profiles/'+encodeURIComponent(uid),{headers:{authorization},cache:'no-store',redirect:'error',signal:AbortSignal.timeout(8000)})
  if([401,403,404].includes(r.status))return null
  if(!r.ok)throw Error('account unavailable')
  const profile=await r.json()
  return {id:uid,name:profile.fields.name.stringValue}
}
function validURL(value){
  try{const u=new URL(value);return u.protocol==='https:'&&!u.username&&!u.password}catch{return false}
}
const recent=new Map()
function throttled(uid){
  const cutoff=Date.now()-60000
  for(const [key,times] of recent)if(times.at(-1)<cutoff)recent.delete(key)
  const times=(recent.get(uid)||[]).filter(t=>t>cutoff)
  if(times.length>=8)return true
  recent.set(uid,[...times,Date.now()])
  return false
}
const validID=id=>typeof id==='string'&&/^[a-zA-Z0-9_-]{1,180}$/.test(id)
const visible=({owner,...rest},uid)=>({...rest,mine:owner===uid})
async function run(req,write){
  const board=new URL(req.url).searchParams.get('board')
  if(!boards.includes(board))return fail('Unknown board.')
  try{
    let user,accountError=false
    try{user=await member(req)}catch{accountError=true}
    const me=user?.id||''
    if(write&&!me)return fail('Sign in to Craft and try again.',401)
    const db=firestore(me?req.headers.get('authorization'):null)
    if(!write){
      const posts=(await db.posts(board)).sort((a,b)=>b.created-a.created).slice(0,300)
      const results=[]
      for(let offset=0;offset<posts.length;offset+=12){
        results.push(...await Promise.all(posts.slice(offset,offset+12).map(async post=>{
          const all=board==='discussions'||me===post.owner
          const replies=all||me?await db.replies(post.id,all?null:me):[]
          return {...visible(post,me),link:validURL(post.link)?post.link:'',
            responses:replies.sort((a,b)=>a.created-b.created).map(({notice,sentAt,...r})=>({
              ...visible(r,me),...(r.owner===me&&notice?{notice,sentAt}:{})
            }))}
        })))
      }
      return json({posts:results,member:user?.name||'',accountError})
    }
    if(!req.headers.get('content-type')?.includes('application/json'))return fail('JSON required.')
    const raw=await req.text()
    if(raw.length>9000)return fail('Message too long.')
    let data
    try{data=JSON.parse(raw)}catch{return fail('Invalid request.')}
    if(!data||typeof data!=='object')return fail('Invalid request.')
    const {action,id,parent}=data
    const read=(key,max)=>typeof data[key]==='string'?data[key].trim().slice(0,max):''
    const body=read('body',2400),key=me+'_'+randomUUID()
    const author={owner:me,name:user.name}
    if(action==='delete'||action==='withdraw'){
      const postId=action==='delete'?id:parent
      if(!validID(id)||!validID(postId))return fail('Invalid record.')
      const post=await db.post(postId)
      if(post.board!==board)return fail('Unavailable.',404)
      if(action==='delete'){
        if(post.owner!==me)return fail('Only the author may delete a post.',403)
        const replies=await db.replies(id)
        const writes=replies.map(r=>remove(id+'/responses/'+r.id))
        if(board==='jobs')writes.push(...replies.map(r=>remove(id+'/noteIds/'+r.id,false)))
        await db.commit([...writes,remove(id)])
      }else{
        const writes=[remove(parent+'/responses/'+id)]
        if(board==='jobs')writes.push(remove(parent+'/noteIds/'+id,false))
        if(board==='events')writes.push(attendance(parent,-1))
        await db.commit(writes)
      }
      return json({removed:true})
    }
    if(!body&&!(board==='events'&&action==='respond'))return fail('Please add details.')
    if(throttled(me))return fail('Please wait a minute before posting again.',429)
    if(action==='respond'){
      if(!validID(parent))return fail('Invalid parent.')
      const post=await db.post(parent)
      if(post.board!==board||post.hidden)return fail('Post no longer available.',404)
      if(board==='jobs'&&post.owner===me)return fail('You posted this job.')
      const event=board==='events'
      if(event&&post.start<=Date.now())return fail('This event has started.')
      const responseId=event?me:randomUUID()
      const writes=[create(parent+'/responses/'+responseId,{...author,body:event?'':body})]
      if(board==='jobs')writes.push(create(parent+'/noteIds/'+responseId,{}))
      if(event)writes.push(attendance(parent,1))
      await db.commit(writes)
      return json({id:responseId},201)
    }
    if(action!=='create')return fail('Unknown action.')
    const title=read('title',120),tag=read('tag',60),place=read('place',100),company=read('company',100),link=read('link',500)
    const start=board==='events'?Date.parse(read('start',16)+'+05:30'):0
    if(!title||!tag||(board!=='discussions'&&!place)||(board==='jobs'&&!company))return fail('Complete all required fields.')
    if(link&&!validURL(link))return fail('Use an HTTPS link.')
    if(board==='events'&&(!Number.isFinite(start)||start<=Date.now()))return fail('Choose a future date and time in India.')
    const minutes=board==='events'?Number(data.minutes??60):60
    if(!Number.isInteger(minutes)||minutes<1||minutes>10080)return fail('Enter a valid duration.')
    await db.commit([create(key,{...author,board,title,body,tag,place,company,link,start,minutes,hidden:false,total:0})])
    return json({id:key},201)
  }catch(error){
    if(error.status===403)return fail('You cannot perform this action.',403)
    if(error.status===404)return fail('Record no longer available.',404)
    if(error.status===409)return fail('Already registered or recently updated. Refresh and try again.',409)
    console.error('Community board failure',error?.code||error?.name)
    return fail('Could not load the community board. Please try again.',503)
  }
}
export async function GET(req){return run(req,false)}
export async function POST(req){return run(req,true)}
