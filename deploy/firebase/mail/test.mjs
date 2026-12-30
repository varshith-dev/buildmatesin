import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import vm from 'node:vm'
const sent=[], state={uid:'reader'}
const day=86400000, now=Date.now()

const ticket={id:'event_member',event:'event',owner:'member',email:'rsvp@example.invalid',created:'stamp',title:'Workshop',start:now+2*day}
const event={id:'event',start:ticket.start,title:'Workshop',place:'Hyderabad'}
const reply={id:'member',verified:true,created:'stamp'}
const rows={boardPosts:[event],responses:[reply],eventMail:[ticket]}
const scope={
 PropertiesService:{getScriptProperties:()=>({getProperty:k=>state[k],getProperties:()=>({...state}),deleteProperty:k=>delete state[k],setProperty:(k,v)=>state[k]=v})},
 Gmail:{Users:{Settings:{SendAs:{get:()=>({sendAsEmail:'rsvp@buildmates.in',verificationStatus:'accepted'})}}}},
 Utilities:{formatDate:()=>'',base64EncodeWebSafe:x=>x,computeDigest:(_,x)=>x,DigestAlgorithm:{}},
 console:{log(){}}
}
vm.createContext(scope)
vm.runInContext(readFileSync(new URL('Code.gs',import.meta.url),'utf8'),scope)
scope.request_=(_,body)=>{
 if(body.returnSecureToken)return {localId:'reader'}
 if(body.writes){rows.eventMail=[];return {}}
 const data=rows[body.structuredQuery.from[0].collectionId]
 return data.length?data.map(document=>({document})):[{readTime:'now'}]
}
scope.unpack_=x=>x
scope.Session={getEffectiveUser:()=>({getEmail:()=> 'private@example.invalid'})}
assert.throws(()=>scope.install(),/designated/)
state.account='community@example.invalid'
assert.throws(()=>scope.deliver(),/designated/)
scope.Session={getEffectiveUser:()=>({getEmail:()=>state.account})}
scope.requireSender_()
scope.sendMail_=(to,subject)=>{assert.equal(to,ticket.email);sent.push(subject.split(' • ')[1].split(' — ')[0])}
const tick=scope.process_
tick();tick()
event.place='Online';tick();tick()
reply.notice='Bring a kit';reply.sentAt='tomorrow';tick()
event.start=now+day+5000;tick()
vm.runInContext('Date.now=()=>'+(now+6000),scope)
tick();tick()
rows.boardPosts=[];state.deliveries=JSON.stringify(Array(100).fill(now));tick()
assert.equal(rows.eventMail.length,1)
state.deliveries="[]";tick();tick()
assert.deepEqual(sent,['RSVP confirmed','Event updated','Event updated','Event updated','Event reminder','Event cancelled'])
assert.equal(rows.eventMail.length,0)
rows.boardPosts=[event];rows.eventMail=[ticket];reply.verified=false;tick()
rows.eventMail=[];rows.boardPosts=[];tick()
assert.equal(sent.length,6)
console.log('Passed confirmation, edit, notice, reminder, cancellation, quota retry, deduplication and unverified/withdrawn exclusions')
