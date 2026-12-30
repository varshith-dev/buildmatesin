import {root} from '../community-db.js'
const field=value=>typeof value==='string'?{stringValue:value}:typeof value==='boolean'?{booleanValue:value}:{integerValue:String(value)}
const fields=data=>Object.fromEntries(Object.entries(data).map(([key,value])=>[key,field(value)]))
function decode(doc){
  const result={id:doc.name.split('/').pop()}
  for(const [key,value] of Object.entries(doc.fields)){
    result[key]=value.timestampValue?Date.parse(value.timestampValue):value.integerValue!=null?Number(value.integerValue):value.booleanValue??value.stringValue
  }
  return result
}
export function firestore(authorization){
  async function call(path,body){
    const headers={'Content-Type':'application/json'}
    if(authorization)headers.Authorization=authorization
    const res=await fetch('https://firestore.googleapis.com/v1/'+root+path,{
      method:body?'POST':'GET',headers,body:body?JSON.stringify(body):undefined,
      cache:'no-store',redirect:'error',signal:AbortSignal.timeout(12000)
    })
    const data=await res.json()
    if(!res.ok)throw Object.assign(Error('Firestore request failed'),{status:res.status,code:data.error?.status})
    return data
  }
  async function query(parent,collection,conditions){
    const filters=Object.entries(conditions).map(([fieldPath,value])=>({fieldFilter:{field:{fieldPath},op:'EQUAL',value:field(value)}}))
    const where=filters.length>1?{compositeFilter:{op:'AND',filters}}:filters[0]
    const rows=await call(parent+':runQuery',{structuredQuery:{from:[{collectionId:collection}],where}})
    return rows.filter(row=>row.document).map(row=>decode(row.document))
  }
  return {
    posts:board=>query('','boardPosts',{board,hidden:false}),
    overview:()=>query('','boardPosts',{}),
    post:async id=>decode(await call('/boardPosts/'+id)),
    replies:(id,owner)=>query('/boardPosts/'+id,'responses',owner?{owner}:{}),
    commit:writes=>call(':commit',{writes}),
  }
}
export function create(path,data){
  return {update:{name:root+'/boardPosts/'+path,fields:fields(data)},currentDocument:{exists:false},
    updateTransforms:[{fieldPath:'created',setToServerValue:'REQUEST_TIME'}]}
}
export function remove(path,required=true){
  return {delete:root+'/boardPosts/'+path,...(required?{currentDocument:{exists:true}}:{})}
}
export function attendance(id,delta){
  return {transform:{document:root+'/boardPosts/'+id,fieldTransforms:[{fieldPath:'total',increment:field(delta)}]}}
}
export function visibility(id,hidden){
  return {update:{name:root+'/boardPosts/'+id,fields:fields({hidden})},updateMask:{fieldPaths:['hidden']},currentDocument:{exists:true}}
}
