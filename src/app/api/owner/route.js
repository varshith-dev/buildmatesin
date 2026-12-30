import { createRemoteJWKSet, jwtVerify } from 'jose'
import { createHash } from 'node:crypto'
import { database } from '../community-db'

const project = 'buildmates-hyderabad'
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
  const db = database()
  try {
    const posts=db.prepare(`SELECT id,board,title,name,body,created,
      id IN (SELECT id FROM hidden_posts) AS hidden FROM posts ORDER BY created DESC`).all()
    return reply({posts})
  } finally { db.close() }
}

export async function POST(req) {
  if (!await authorized(req)) return reply({},403)
  if (req.headers.get('content-type') !== 'application/json') return reply({},415)
  const data = await req.json().catch(()=>null)
  if (typeof data?.id !== 'string' || typeof data.hidden !== 'boolean') return reply({},400)
  const db = database()
  try {
    if (data.hidden) db.prepare('INSERT OR IGNORE INTO hidden_posts SELECT id FROM posts WHERE id=?').run(data.id)
    else db.prepare('DELETE FROM hidden_posts WHERE id=?').run(data.id)
    return reply({ok:true})
  } finally { db.close() }
}
