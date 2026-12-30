let boardAuth
async function boardToken(){
 try{
  if(!boardAuth){
    const [{initializeApp},{getAuth},config]=await Promise.all([
      import('https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js'),
      import('https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js'),
      fetch('/api/owner?config').then(r=>r.json())])
    boardAuth=getAuth(initializeApp(config))
    await boardAuth.authStateReady()
  }
  return await boardAuth.currentUser?.getIdToken()||''
 }catch{return ''}
}
const $=s=>document.querySelector(s), board=document.body.dataset.board
const events=board==='events', jobs=board==='jobs', talk=board==='discussions'
const cats=events?['Workshop','Meetup','Hackathon','Buildathon','Faculty development','Student development','Other']:jobs?['Full-time','Part-time','Internship','Contract','Freelance','Other']:['Hardware','Software','Physical AI','Design','Manufacturing','Careers','Looking for teammates','General']
const dialog=$('dialog'),form=$('form'),account=$('#account'),login=account.href
let posts=[],member='',busy=false,token='',loading=true
const el=(tag,text='',css='')=>{const n=document.createElement(tag);n.textContent=text;n.className=css;return n}
function button(text,fn,css='minor'){
 const n=el('button',text,css);n.onclick=fn;return n
}
const opts=(node,items)=>items.forEach(t=>node.add(new Option(t,t)))
opts($('#category'),[events?'All formats':jobs?'All job types':'All topics',...cats])
if(events)$('#view').add(new Option('My RSVPs','rsvp'))
if(jobs)$('#view').add(new Option('My referrals','referrals'))
$('.menu').onclick=()=>$('.menu').setAttribute('aria-expanded',String($('nav').classList.toggle('show')))
$('.close').onclick=()=>dialog.close()
dialog.oncancel=e=>{if(busy)e.preventDefault()}
document.addEventListener('keydown',e=>{if(e.key==='Escape'){$('nav').classList.remove('show');$('.menu').setAttribute('aria-expanded','false')}})
async function api(data){
 if(data)token=await boardToken()
 const headers={}
 if(token)headers.Authorization='Bearer '+token
 if(data)headers['Content-Type']='application/json'
 const r=await fetch('/api/board?board='+board,{headers,method:data?'POST':'GET',body:data?JSON.stringify(data):undefined,cache:'no-store'})
 const result=await r.json()
 if(!r.ok)throw Error(result.error||'Please retry.')
 return result
}
async function load(){
 loading=true
 try{
  token=await boardToken()
  const data=await api()
  posts=data.posts;member=data.member
  account.href=member?'/craft/login':login
  account.textContent=member?'My account':'Sign in'
  $('#notice').textContent=data.accountError?'Could not verify your Craft session. Refresh to reconnect.':token&&!member?'Please sign in again to post.':''
  loading=false;render()
 }catch{
  $('#notice').replaceChildren('Unable to refresh the board. ',button('Retry',load))
  loading=false
 }
}
const date=(value,time=false)=>new Date(value).toLocaleString('en-IN',{day:'numeric',month:'short',year:'numeric',timeZone:'Asia/Kolkata',...time?{hour:'numeric',minute:'2-digit'}:{}})+(time?' IST':'')
function render(){
 const query=$('#query').value.toLowerCase().trim(),view=$('#view').value,cat=$('#category')
 const list=$('#list');list.replaceChildren();$('#empty').hidden=true
 const items=posts.filter(p=>(!cat.selectedIndex||p.tag===cat.value)&&[p.title,p.company,p.body,p.place,p.name,p.tag].join(' ').toLowerCase().includes(query)&&(view==='all'||(view==='mine'?p.mine:p.responses.some(r=>r.mine)))&&(!events||p.start>Date.now()||view!=='all'))
 if(events)items.sort((a,b)=>a.start-b.start)
 if(view!=='all'&&!member){list.append(button('Sign in to view your activity',()=>location.assign(login)));return}
 if(!items.length){
  if(query||cat.selectedIndex||view!=='all'){
   list.append(el('p','No matches in this view.'),button('Clear filters',reset))
  }else $('#empty').hidden=false
 }
 items.forEach(p=>{
  const card=el('article'),row=el('div','','row'),actions=el('div','','buttons')
  card.id=p.id
  row.append(el('span',p.tag,'badge'),el('small',p.name+' · '+date(p.created)))
  card.append(row,el('h3',p.title))
  if(!talk)card.append(el('p',events?date(p.start,true)+' · '+p.place:p.company+' · '+p.place,'meta'))
  card.append(el('p',p.body))
  if(p.link){
   const a=el('a',events?(new URL(p.link).hostname==='meet.google.com'?'Join Google Meet':'Event details'):jobs?'View opening':'View resource','button')
   a.href=p.link;a.rel='noopener noreferrer nofollow';a.target='_blank';actions.append(a)
  }
  if(events){
   if(p.start>Date.now()){
    const calendar=el('a','Add to Google Calendar','button')
    calendar.href=googleCalendarURL(p)
    calendar.target='_blank'
    calendar.rel='noopener noreferrer'
    actions.append(calendar)
   }
   const attending=p.responses.find(r=>r.mine)
   if(attending){
     const status=el('div','','response')
     status.append(el('strong','Your RSVP is confirmed'))
     if(attending.notice){
       const notice=el('p',attending.notice)
       notice.style.whiteSpace='pre-wrap'
       status.append(notice,el('small','Event update · '+date(attending.sentAt,true)))
     }
     card.append(status)
   }
   actions.append(el('small',p.total+' going'))
   if(p.start>Date.now())actions.append(button(attending?'Cancel RSVP':'RSVP',()=>compose(attending?'withdraw':'respond',p,attending),''))
  }else if(!jobs||!p.mine){
   actions.append(button(talk?'Reply':'Refer someone',()=>compose('respond',p),''))
   if(jobs)actions.append(button('Request referral',()=>compose('request',p)))
  }
  actions.append(button('Copy link',async e=>{
   const url=location.origin+location.pathname+'#'+p.id
   try{await navigator.clipboard.writeText(url);e.target.textContent='Copied'}catch{prompt('Copy this link',url)}
  }))
  if(p.mine)actions.append(button('Delete post',()=>compose('delete',p),'remove'))
  card.append(actions)
  if(p.responses.length&&(!events||p.mine)){
   card.append(el('p',events?'Attendees':jobs?'Private referrals':'Replies','meta'))
   for(const r of p.responses){
    const reply=el('div','','response'),header=el('div','','row')
    header.append(el('strong',r.name+' · '+date(r.created)))
    if(r.mine&&!events)header.append(button(jobs?'Withdraw':'Delete reply',()=>compose('withdraw',p,r),'remove'))
    reply.append(header)
    if(!events)reply.append(el('p',r.body))
    card.append(reply)
   }
  }
  list.append(card)
 })
}
function reset(){$('#query').value='';$('#category').selectedIndex=0;$('#view').value='all';render()}
function field(name,label,type='text',max=120,hint=''){
 const l=el('label',label),n=el(['textarea','select'].includes(type)?type:'input')
 n.name=name;n.required=type!=='url'
 if(type==='select')opts(n,cats)
 else{
  if(type==='textarea')n.rows=4
  else n.type=type
  n.maxLength=max;n.placeholder=hint
 }
 l.append(n);form.append(l)
}
function compose(action,p,r){
 if(loading||busy)return
 if(!member){location.assign(login);return}
 const create=action==='create',remove=action==='delete'||action==='withdraw',request=action==='request'
 const label=create?$('#create').textContent.replace('＋',''):remove?(action==='delete'?'Delete post':events?'Cancel RSVP':jobs?'Withdraw referral':'Delete reply'):events?'Confirm RSVP':talk?'Post reply':request?'Request referral':'Refer someone'
 $('#heading').textContent=label
 $('#guide').textContent=remove?(action==='delete'?'This permanently removes your post and all responses.':'This removes your response from this post.'):create?'Your name and post will be public. Keep personal contact details out of the post.':events?'The organiser can see your name. Buildmates admins can see your name and account email for event updates. Check the event details for any separate registration.':talk?'Your name and reply will be public.':'Only you and the job poster can see this note. Include a way to reach you. Share another person’s details only with their permission.'
 $('#error').textContent='';form.replaceChildren()
 if(create){
  field('title',events?'Event name':jobs?'Job title':'Discussion title')
  if(jobs)field('company','Company','text',100)
  field('tag',events?'Format':jobs?'Job type':'Topic','select')
  if(events){
   field('start','Date and time (IST)','datetime-local')
   field('minutes','Duration in minutes','number')
   Object.assign(form.elements.minutes,{min:1,max:10080,value:60})
  }
  if(!talk)field('place',events?'Venue or online platform':'Location or remote','text',100)
  field('body',jobs?'Role and how to apply':'Details','textarea',2400)
  field('link',events?'Public registration or Google Meet link (optional)':jobs?'Job link (optional)':'Resource link (optional)','url',500,'https://')
 }else{
  if(p)form.append(el('p',p.title,'meta'))
  if(!remove&&!events)field('body',talk?'Your reply':request?'Your experience and contact':'Candidate, fit and contact','textarea',2300)
 }
 const submit=el('button',create?'Publish':label)
 form.append(submit)
 form.onsubmit=async e=>{
  e.preventDefault();if(busy)return
  const values=Object.fromEntries(new FormData(form))
  if(jobs&&!create&&!remove)values.body=(request?'Referral request — ':'Recommendation — ')+values.body.trim()
  busy=true;submit.disabled=true;$('.close').disabled=true
  try{
   const result=await api({...values,action:request?'respond':action,id:r?.id||p?.id,parent:p?.id})
   dialog.close();reset();await load()
   if(!$('#notice').textContent)$('#notice').textContent=remove?'Removed.':create?'Published.':events?'RSVP confirmed.':jobs?'Private note sent to the job poster.':'Reply posted.'
   document.getElementById(create?result.id:p?.id)?.scrollIntoView({block:'nearest'})
  }catch(err){$('#error').textContent=err.message}
  finally{busy=false;submit.disabled=false;$('.close').disabled=false}
 }
 dialog.showModal()
}
$('#create').onclick=()=>compose('create')
for(const s of ['#query','#category','#view'])$(s).oninput=render
window.addEventListener('pageshow',e=>{if(e.persisted)load()})
window.addEventListener('storage',e=>{if(e.key?.startsWith('firebase:authUser:'))load()})
load().then(()=>document.getElementById(location.hash.slice(1))?.scrollIntoView())

