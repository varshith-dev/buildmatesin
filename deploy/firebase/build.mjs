import {cpSync,rmSync,writeFileSync,readFileSync,mkdirSync,renameSync,readdirSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
rmSync('.build',{recursive:true,force:true})
mkdirSync('.build')
for(const file of ['src','images','public','package.json','tsconfig.json'])cpSync('../../'+file,'.build/'+file,{recursive:true})
process.chdir('.build')
const read=f=>readFileSync(f,'utf8'),write=writeFileSync
const edit=(f,fn)=>write(f,fn(read(f)))
write('next.config.mjs',"export default {output:'export',images:{unoptimized:true}}")
const api='src/app/api/'
const db=read(api+'community-db.js')+read(api+'board/firestore.js').replace(/^import.*\n/,'')
const handler=read(api+'board/route.js').split('const boards =')[1]
write('public/community/board-api.js',db+'\nconst randomUUID=()=>crypto.randomUUID()\nconst boards ='+handler
 .replace(/async function member[\s\S]+?const r=await fetch/,`async function member(req,uid){
   if(!uid)return null
   const authorization=req.headers.get('authorization')
   const r=await fetch`)
 .replace('async function run(req,write)','export async function run(req,write,uid,verified)')
 .replace('await member(req)','await member(req,uid)')
 .replace("...author,body:event", "...author,...(event&&verified?{verified:true}:{}),body:event")
 .replace("if(event)writes.push(attendance(parent,1))",`if(event){
        if(verified){
          const ticket=create('unused',{event:parent,owner:me,email:verified,title:post.title,place:post.place,start:post.start})
          ticket.update.name=root+'/eventMail/'+parent+'_'+me
          writes.push(ticket)
        }
        writes.push(attendance(parent,1))
      }`)
 .replace("if(board==='events')writes.push(attendance(parent,-1))",`if(board==='events'){
          if(verified)writes.push({delete:root+'/eventMail/'+parent+'_'+me})
          writes.push(attendance(parent,-1))
        }`)
 .split('export async function GET')[0])
for(const f of [api,'src/proxy.ts','src/app/2027/admin','src/app/craft/[id]','public/community/admin.js','public/community/admin.html'])rmSync(f,{recursive:true,force:true})
mkdirSync('src/app/craft/item')
write('src/app/craft/item/page.tsx',`"use client"
import {useEffect,useState} from 'react'
import {BrandCornerLogo} from "@/components/BrandCornerLogo"
import {CraftDetailView} from "@/components/CraftDetailView"
export default function Detail(){
 const [id,set]=useState('')
 useEffect(()=>set(new URLSearchParams(location.search).get('id')||location.pathname.split('/').filter(Boolean).pop()||''),[])
 return <main className="min-h-screen bg-white pt-14"><BrandCornerLogo/>{/^[a-zA-Z0-9_-]+$/.test(id)&&<CraftDetailView id={id}/>}</main>
}`)
for(const f of readdirSync('src/components').filter(f=>f.endsWith('.tsx')))edit('src/components/'+f,s=>s.replaceAll('/craft/${','/craft/item?id=${'))
for(const f of ['src/lib/firebase.ts','public/community/boards.js'])edit(f,s=>s.replace('/api/owner?config','/__/firebase/init.json'))
edit('public/community/boards.js',s=>s.replace("const r=await fetch('/api/board?board='+board",`const {run}=await import('/community/board-api.js')
 const user=boardAuth?.currentUser
 const r=await run(new Request(location.origin+'/api/board?board='+board`).replace("cache:'no-store'})","cache:'no-store'}),!!data,user?.uid,user?.emailVerified&&user.email)")
 .replace("if(data)token=await boardToken()",`if(events&&data?.action==='respond'&&boardAuth?.currentUser&&!boardAuth.currentUser.emailVerified){
   const user=boardAuth.currentUser
   await user.reload()
   if(!user.emailVerified){
     const {sendEmailVerification}=await import('https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js')
     await sendEmailVerification(user)
     throw Error('Check your inbox to verify your email, then confirm your RSVP again.')
   }
   await user.getIdToken(true)
 }
 if(data)token=await boardToken()`)
 .replace('Check the event details','Verified addresses are used for confirmations, reminders, changes and cancellations when email delivery is active. Check the event details'))
edit('src/components/AdminBoardTools.tsx',s=>s.replace('import {collection','import {setDoc,collection')
 .replace(/    const token=[\s\S]*?    if\(!r.ok\).*?\n/,`    const owner=auth.currentUser!.uid
    const name=(await getDoc(doc(db,'profiles',owner))).data()!.name
    await setDoc(doc(db,'boardPosts',owner+'_'+crypto.randomUUID()),{...details,board,name,owner,created:serverTimestamp(),total:0,hidden:false})
`)
 .replace('No email will be sent.','Verified registrants also receive an email when automatic delivery is active.'))
edit('src/components/BoardModeration.tsx',s=>s.replace('import {firebase}',"import {collection,getDocs,doc,updateDoc} from 'firebase/firestore/lite'\nimport {firebase}")
 .replace(/  const \{auth\}[\s\S]*?return result.json\(\)/,`  const {db}=await firebase()
  if(change){await updateDoc(doc(db,'boardPosts',change.id),{hidden:change.hidden});return {posts:[]}}
  const rows=await getDocs(collection(db,'boardPosts'))
  return {posts:rows.docs.map(d=>({...d.data(),id:d.id,created:d.data().created.toMillis()} as Post)).sort((a,b)=>b.created-a.created)}`))
for(const f of ['opengraph-image','twitter-image'])edit('src/app/'+f+'.tsx',s=>"export const dynamic='force-static'\n"+s)
execFileSync('npm',['run','build'],{stdio:'inherit'})
for(const page of ['index','events','jobs','discussions'])cpSync('out/community/'+page+'.html','out/'+page+'.html')
rmSync('../site',{recursive:true,force:true})
renameSync('out','../site')
