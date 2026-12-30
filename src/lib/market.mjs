import {doc, collection, getDoc, getDocs, query, where, writeBatch, addDoc, setDoc, deleteDoc, serverTimestamp as now} from 'firebase/firestore/lite'

const date = t => t.toDate().toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric',timeZone:'Asia/Kolkata'})
/** @param {import("firebase/firestore/lite").Firestore} db
 * @param {string} group
 * @param {string|null} [field]
 * @param {string|null} [value]
 * @returns {Promise<Array<import("firebase/firestore/lite").DocumentData>>} */
export async function rows(db,group,field=null,value=null){
  const ref=collection(db,group)
  const snap=await getDocs(field?query(ref,where(field,'==',value)):ref)
  return snap.docs.map(d=>({...d.data(),id:d.id})).sort((a,b)=>b.created?.toMillis()-a.created?.toMillis())
}
export async function account(db,user,options={}){
  const id=user.uid,ref=doc(db,'profiles',id)
  const existing=await getDoc(ref)
  if(existing.exists())return {...existing.data(),id}
  const referralCode=crypto.randomUUID().replaceAll('-','').slice(0,12).toUpperCase()
  const name=(options.name||user.displayName||user.email.split('@')[0]).trim().slice(0,80)
  const profile={name,email:user.email,city:(options.city||'Hyderabad').slice(0,80),referralCode}
  const batch=writeBatch(db)
  batch.set(ref,{...profile,created:now()})
  batch.set(doc(db,'codes',referralCode),{uid:id})
  try{await batch.commit()}catch(error){
    const retry=await getDoc(ref)
    if(retry.exists())return {...retry.data(),id}
    throw error
  }
  if(options.refCode){
    const inviter=(await getDoc(doc(db,'codes',options.refCode))).data()?.uid
    if(inviter&&inviter!==id)await setDoc(doc(db,'invites',id),{name,inviter,created:now()})
  }
  return {...profile,id}
}
export async function publish(db,user,item){
  const ref=doc(collection(db,'products')),batch=writeBatch(db)
  const {title,price,category,condition,location,shipping,image,description,specs}=item
  batch.set(ref,{title,price,category,condition,location,shipping,image,description,specs:specs.join(', '),seller:user.id,sellerName:user.name,created:now()})
  batch.set(doc(db,'contacts',ref.id),{email:user.email})
  await batch.commit()
  return ref.id
}
export async function remove(db,id){
  const batch=writeBatch(db)
  batch.delete(doc(db,'contacts',id))
  batch.delete(doc(db,'products',id))
  await batch.commit()
}
export async function favorite(db,uid,product,save){
  const ref=doc(db,'favorites',uid+'_'+product)
  if(save)await setDoc(ref,{uid,product,created:now()})
  else await deleteDoc(ref)
}
export function send(db,user,product,message){
  return addDoc(collection(db,'messages'),{seller:product.seller,buyer:user.id,listingId:product.id,listingTitle:product.title,senderName:user.name,senderEmail:user.email,message,created:now()})
}
export function listing(p,uid){
  return {...p,specs:p.specs.split(', ').filter(Boolean),sellerHandle:'@'+p.sellerName.toLowerCase().replace(/[^a-z0-9]/g,'').slice(0,16),sellerEmail:'',postedAt:date(p.created),isUserListing:p.seller===uid}
}
export async function referrals(db,user){
  const invites=await rows(db,'invites','inviter',user.id)
  return {referralCode:user.referralCode,referralCount:invites.length,referrals:invites.map(r=>({name:r.name,joinedAt:date(r.created)}))}
}
export async function inbox(db,id){
  return (await rows(db,'messages','seller',id)).map(r=>({...r,sentAt:date(r.created)}))
}
export async function overview(db){
  const [people,items,saves,mail,invites,blocked]=await Promise.all(['profiles','products','favorites','messages','invites','blocked'].map(k=>rows(db,k)))
  const users=people.map(p=>({...p,blocked:blocked.some(b=>b.id===p.id),joinedAt:date(p.created),referralCount:invites.filter(i=>i.inviter===p.id).length,referredByName:people.find(u=>u.id===invites.find(i=>i.id===p.id)?.inviter)?.name||'',listingsCount:items.filter(l=>l.seller===p.id).length}))
  const listings=items.map(p=>({...listing(p,null),sellerEmail:people.find(u=>u.id===p.seller)?.email||'',inquiryCount:mail.filter(m=>m.listingId===p.id).length,savedCount:saves.filter(s=>s.product===p.id).length}))
  const inquiries=mail.map(m=>({...m,sentAt:date(m.created)}))
  const sum=list=>list.reduce((n,l)=>n+l.price,0)
  const categories=[...new Set(items.map(p=>p.category))].map(category=>{
    const group=items.filter(p=>p.category===category)
    return {category,count:group.length,totalValue:sum(group)}
  })
  return {users,listings,inquiries,categories,metrics:{totalUsers:users.length,newUsers7d:users.filter(u=>u.created.toMillis()>Date.now()-604800000).length,referredUsers:invites.length,totalListings:items.length,totalValueInr:sum(items),totalSaved:saves.filter(s=>items.some(p=>p.id===s.product)).length,totalInquiries:mail.length}}
}
