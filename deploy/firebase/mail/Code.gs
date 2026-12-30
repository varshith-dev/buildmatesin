function install(){
  requireSender_()
  const p=PropertiesService.getScriptProperties()
  const config=JSON.parse(UrlFetchApp.fetch('https://buildmates-hyderabad.web.app/__/firebase/init.json').getContentText())
  if(config.projectId!=='buildmates-hyderabad')throw Error('Check project')
  if(!p.getProperty('password'))p.setProperties({email:'event-mail-'+Utilities.getUuid()+'@example.invalid',password:Utilities.getUuid()+Utilities.getUuid()})
  const op=p.getProperty('uid')?'signInWithPassword':'signUp'
  const account=request_('https://identitytoolkit.googleapis.com/v1/accounts:'+op+'?key='+config.apiKey,
    {email:p.getProperty('email'),password:p.getProperty('password'),returnSecureToken:true})
  p.setProperties({uid:account.localId,key:config.apiKey})
  console.log('Mail reader UID '+account.localId)
  console.log('Verified event sender')
  if(!ScriptApp.getProjectTriggers().some(t=>t.getHandlerFunction()==='deliver'))
    ScriptApp.newTrigger('deliver').timeBased().everyMinutes(10).create()
}
function request_(url,body,token){
  const options={muteHttpExceptions:true,followRedirects:false}
  if(token)options.headers={Authorization:'Bearer '+token}
  if(body)Object.assign(options,{method:'post',contentType:'application/json',payload:JSON.stringify(body)})
  const response=UrlFetchApp.fetch(url,options)
  if(response.getResponseCode()!==200)throw Error('Google request failed '+response.getResponseCode())
  return JSON.parse(response.getContentText())
}
function unpack_(doc){
  const row={id:doc.name.split('/').pop()}
  for(const k of Object.keys(doc.fields)){
    const v=doc.fields[k]
    row[k]=v.integerValue!==undefined?Number(v.integerValue):v.timestampValue||v.stringValue||v.booleanValue
  }
  row.revision=doc.updateTime
  return row
}
const sender='rsvp@buildmates.in'
function requireSender_(){
  const account=PropertiesService.getScriptProperties().getProperty('account')
  if(!account||Session.getEffectiveUser().getEmail().toLowerCase()!==account.toLowerCase())
    throw Error('Use the designated community Gmail account and set account in Script Properties.')
  const alias=Gmail.Users.Settings.SendAs.get('me',sender)
  if(alias.sendAsEmail!==sender||alias.verificationStatus!=='accepted')throw Error('Verify the RSVP sender in Gmail first.')
}
function sendMail_(to,subject,body){
  const base64=text=>Utilities.base64Encode(text,Utilities.Charset.UTF_8)
  const mime=['From: Buildmates Hyderabad <'+sender+'>','To: '+to,
    'Subject: =?UTF-8?B?'+base64(subject)+'?=','MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8','Content-Transfer-Encoding: base64','',
    base64(body).match(/.{1,76}/g).join('\r\n')].join('\r\n')
  Gmail.Users.Messages.send({raw:Utilities.base64EncodeWebSafe(mime,Utilities.Charset.UTF_8)},'me')
}
function deliver(){
  requireSender_()
  const lock=LockService.getScriptLock()
  if(!lock.tryLock(1000))return
  try{process_()}finally{lock.releaseLock()}
}
function process_(){
  const store=PropertiesService.getScriptProperties(),state=store.getProperties()
  const session=request_('https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key='+state.key,
    {email:state.email,password:state.password,returnSecureToken:true})
  if(session.localId!==state.uid)throw Error('Wrong mail reader')
  const read=(path,query)=>request_('https://firestore.googleapis.com/v1/projects/buildmates-hyderabad/databases/(default)/documents'+path,query,session.idToken)
  const query=(path,collectionId,where)=>{
    const rows=read(path+':runQuery',{structuredQuery:{from:[{collectionId}],where}})
    if(!Array.isArray(rows)||!rows.length||rows.some(x=>x.error||!x.document&&!x.readTime))throw Error('Incomplete event query')
    return rows.filter(x=>x.document).map(x=>unpack_(x.document))
  }
  const events=query('','boardPosts',{fieldFilter:{field:{fieldPath:'board'},op:'EQUAL',value:{stringValue:'events'}}})
  const now=Date.now(),day=86400000
  const deliveries=JSON.parse(state.deliveries||'[]').filter(t=>t>now-day)
  let quota=100-deliveries.length,count=0
  const send=(to,kind,event,note)=>{
    if(quota<=0||Date.now()-now>230000)return false
    if(!/^[^@,;<>\s]+@[^@,;<>\s]+$/.test(to))return true
    const when=Utilities.formatDate(new Date(event.start),'Asia/Kolkata','EEE, d MMM yyyy, h:mm a')+' IST'
    const title=event.title.replace(/[\r\n]/g,' ')
    const body=[kind,title,when,event.place,note,'','Manage your RSVPs at https://buildmates.in/events','Buildmates Hyderabad'].filter(x=>x!==undefined).join('\n')
    sendMail_(to,'Buildmates • '+kind+' — '+title,body)
    deliveries.push(Date.now())
    store.setProperty('deliveries',JSON.stringify(deliveries))
    quota--
    count++
    return true
  }
  const tickets=query('','eventMail').sort((a,b)=>Number(events.some(e=>e.id===a.event))-Number(events.some(e=>e.id===b.event)))
  const active=new Set(tickets.map(t=>'r:'+t.id))
  for(const k of Object.keys(state))if(k.startsWith('r:')&&!active.has(k))store.deleteProperty(k)
  const rosters=new Map()
  for(const ticket of tickets){
    if(Date.now()-now>230000)break
    const e=events.find(x=>x.id===ticket.event)
    const key='r:'+ticket.id,old=JSON.parse(state[key]||'{}')
    const clear=()=>{
      request_('https://firestore.googleapis.com/v1/projects/buildmates-hyderabad/databases/(default)/documents:commit',
        {writes:[{delete:'projects/buildmates-hyderabad/databases/(default)/documents/eventMail/'+ticket.id,currentDocument:{updateTime:ticket.revision}}]},session.idToken)
      store.deleteProperty(key)
    }
    if(!e){
      const last=old.start?old:ticket
      if(last.start<=now||send(ticket.email,'Event cancelled',last))clear()
      continue
    }
    if(e.start<=now){clear();continue}
    if(e.hidden)continue
    if(!rosters.has(e.id))rosters.set(e.id,query('/boardPosts/'+e.id,'responses'))
    const r=rosters.get(e.id).find(x=>x.id===ticket.owner&&x.verified===true)
    if(!r||r.created!==ticket.created)continue
    const version=Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,JSON.stringify([e.title,e.start,e.place,e.minutes,e.body,e.tag,e.link])))
    const fresh=old.created!==r.created,notice=r.sentAt&&r.sentAt!==old.sentAt?r.notice:undefined
    const soon=e.start-now<=day
    const kind=fresh?'RSVP confirmed':notice||version!==old.version?'Event updated':soon&&!old.reminded?'Event reminder':''
    if(kind&&send(ticket.email,kind,e,notice)){
      store.setProperty(key,JSON.stringify({title:e.title,place:e.place,start:e.start,created:r.created,version,reminded:soon,sentAt:r.sentAt}))
    }
  }
  console.log('Events checked '+events.length+', emails sent '+count)
}
