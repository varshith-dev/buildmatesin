import { createRemoteJWKSet, jwtVerify } from 'jose'
import { createHash } from 'node:crypto'
import { firestore,visibility } from '../board/firestore.js'

import {project} from '../community-db.js'
const keys = createRemoteJWKSet(new URL('https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com'))
const owner = '732af5f117c4a44f0119219c3e1a2f10c988432c6bf4914bf9f1820ec5d8f0e4'
const reply = (data,status=200) => Response.json(data,{status,headers:{'Cache-Control':'private, no-store','Vary':'Authorization'}})

async function authorized(req) {
  const token = req.headers.get('authorization')?.match(/^Bearer (\S+)$/)?.[1]
  if (!token) return false
  try {
    const {payload} = await jwtVerify(token,keys,{
      issuer:'https://securetoken.google.com/'+project, audience:project,
      algorithms:['RS256'],requiredClaims:['sub','exp','iat','auth_time'],maxTokenAge:'1h'
    })
    return payload.email_verified === true && payload.firebase?.sign_in_provider === 'google.com' &&
      createHash('sha256').update(payload.sub).digest('hex') === owner
  } catch { return false }
}

export async function GET(req) {
  if (new URL(req.url).searchParams.has('config')) {
    const result = await fetch('https://buildmates-hyderabad.web.app/__/firebase/init.json',{redirect:'error',signal:AbortSignal.timeout(8000)})
    const {projectId,apiKey,appId,authDomain} = await result.json()
    if (projectId !== project || authDomain !== project+'.firebaseapp.com') return reply({},503)
    return reply({projectId,apiKey,appId,authDomain})
  }
  if (!await authorized(req)) return reply({error:'Owner sign-in required'},403)
  try {
    const posts=await firestore(req.headers.get('authorization')).overview()
    return reply({posts:posts.sort((a,b)=>b.created-a.created)})
  } catch {return reply({error:'Could not load board posts.'},503)}
}
export async function POST(req) {
  if (!await authorized(req)) return reply({},403)
  if (req.headers.get('content-type') !== 'application/json') return reply({},415)
  const data = await req.json().catch(()=>null)
  if (typeof data?.id!=='string'||!/^[a-zA-Z0-9_-]{1,180}$/.test(data.id)||typeof data.hidden!=='boolean')return reply({},400)
  try {
    await firestore(req.headers.get('authorization')).commit([visibility(data.id,data.hidden)])
    return reply({ok:true})
  } catch {return reply({error:'Could not update visibility.'},503)}
}
