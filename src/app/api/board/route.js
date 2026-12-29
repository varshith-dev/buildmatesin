import { DatabaseSync } from 'node:sqlite'
import { mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { randomUUID } from 'node:crypto'

const boards = ['jobs','events','discussions']
const json = (data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'private, no-store','Vary':'Authorization'}})
const fail=(message,status=400)=>json({error:message},status)
function database(){
  const root = process.cwd().split('/domains/buildmates.in/')[0]
  const dir = process.env.BUILDMATES_BOARD_DIR || (root!==process.cwd()?join(root,'domains/buildmates.in/.community-data'):join(process.env.HOME || process.cwd(),'domains/buildmates.in/.community-data'))
  mkdirSync(dir,{recursive:true,mode:0o700})
  const db=new DatabaseSync(join(dir,'boards.sqlite'))
  db.exec(`PRAGMA busy_timeout=5000; PRAGMA foreign_keys=ON;
    CREATE TABLE IF NOT EXISTS posts(
    id TEXT PRIMARY KEY, board TEXT NOT NULL, owner TEXT NOT NULL, name TEXT NOT NULL,
    title TEXT, body TEXT, tag TEXT, place TEXT, company TEXT, link TEXT, start INTEGER, created INTEGER);
    CREATE INDEX IF NOT EXISTS idx_posts ON posts(board,created);
    CREATE TABLE IF NOT EXISTS responses(
    id TEXT PRIMARY KEY,parent TEXT REFERENCES posts(id) ON DELETE CASCADE,
    owner TEXT NOT NULL,name TEXT NOT NULL,body TEXT,created INTEGER,kind TEXT);
    CREATE UNIQUE INDEX IF NOT EXISTS attend ON responses(parent,owner) WHERE kind='events';
    CREATE INDEX IF NOT EXISTS thread ON responses(parent,created);`)
  db.exec("CREATE TABLE IF NOT EXISTS durations(parent TEXT PRIMARY KEY REFERENCES posts(id) ON DELETE CASCADE, minutes INTEGER NOT NULL)")
  return db
}
async function member(req){
  const authorization=req.headers.get('authorization')
  if(!authorization?.startsWith('Bearer '))return null
  const origin=process.env.CRAFT_BACKEND_URL || 'https://api.buildmates.in'
  const r=await fetch(origin.replace(/\/$/,'')+'/api/auth/me',{headers:{authorization},cache:'no-store',redirect:'error',signal:AbortSignal.timeout(8000)})
  if(r.status===401||r.status===403)return null
  if(!r.ok)throw Error('account unavailable')
  const {user}=await r.json()
  return user?.id ? {id:user.id,name:String(user.name||'Member').slice(0,80)}:null
}
function validURL(value){
  try{const u=new URL(value);return u.protocol==='https:'&&!u.username&&!u.password}catch{return false}
}
async function run(req,write){
  const board=new URL(req.url).searchParams.get('board')
  if(!boards.includes(board))return fail('Unknown board.')
  let db
  try{
    let user,accountError=false
    try{user=await member(req)}catch{accountError=true}
    const me=user?.id||''
    if(write&&!me)return fail('Sign in to Craft and try again.',401)
    db=database()
    if(!write){
      const posts=db.prepare(`SELECT id,name,title,body,tag,place,company,link,start,created,(SELECT minutes FROM durations WHERE parent=posts.id) AS minutes,owner=? AS mine FROM posts WHERE board=? ORDER BY created DESC LIMIT 300`).all(me,board)
      const responses=db.prepare(`SELECT id,name,body,created,owner=? AS mine FROM responses WHERE parent=? AND (kind='discussions' OR owner=? OR ?=1) ORDER BY created`)
      const count=db.prepare("SELECT count(*) AS total FROM responses WHERE parent=?")
      for(const p of posts){
        p.responses=responses.all(me,p.id,me,p.mine)
        if(board==='events')p.total=count.get(p.id).total
      }
      return json({posts,member:user?.name||'',accountError})
    }
    if(!req.headers.get('content-type')?.includes('application/json'))return fail('JSON required.')
    const raw=await req.text()
    if(raw.length>9000)return fail('Message too long.')
    let data
    try{data=JSON.parse(raw)}catch{return fail('Invalid request.')}
    if(!data || typeof data!=='object')return fail('Invalid request.')
    const {action,id='',parent=''}=data
    if(typeof id!=='string'||typeof parent!=='string')return fail('Invalid record.')
    if(action==='delete'||action==='withdraw'){
      const result=action==='delete'?db.prepare('DELETE FROM posts WHERE id=? AND owner=? AND board=?').run(id,me,board):db.prepare('DELETE FROM responses WHERE id=? AND owner=? AND kind=?').run(id,me,board)
      return result.changes?json({removed:true}):fail('Record unavailable.',404)
    }
    const read=(key,max)=>typeof data[key]==='string'?data[key].trim().slice(0,max):''
    const body=read('body',2400),now=Date.now(),key=randomUUID()
    if(!body && !(board==='events'&&action==='respond'))return fail('Please add details.')
    const recent=db.prepare('SELECT (SELECT count(*) FROM posts WHERE owner=? AND created>?) + (SELECT count(*) FROM responses WHERE owner=? AND created>?) AS n').get(me,now-60000,me,now-60000)
    if(recent.n>=8)return fail('Please wait a minute before posting again.',429)
    if(action==='respond'){
      const post=db.prepare('SELECT owner,start FROM posts WHERE id=? AND board=?').get(parent,board)
      if(!post)return fail('Post no longer available.',404)
      if(board==='jobs'&&post.owner===me)return fail('You posted this job.')
      if(board==='events'&&post.start<=now)return fail('This event has started.')
      const added=db.prepare('INSERT OR IGNORE INTO responses VALUES(?,?,?,?,?,?,?)').run(key,parent,me,user.name,board==='events'?'':body,now,board)
      if(!added.changes)return fail('You have already joined this event.')
    }else if(action==='create'){
      const title=read('title',120),tag=read('tag',60),place=read('place',100),company=read('company',100),link=read('link',500)
      const start=board==='events'?Date.parse(read('start',16)+'+05:30'):0
      if(!title||!tag||(board!=='discussions'&&!place)||(board==='jobs'&&!company))return fail('Complete all required fields.')
      if(link&&!validURL(link))return fail('Use an HTTPS link.')
      if(board==='events'&&(!Number.isFinite(start)||start<=now))return fail('Choose a future date and time in India.')
      const minutes=Number(data.minutes??60)
      if(board==='events'&&(!Number.isInteger(minutes)||minutes<1||minutes>10080))return fail('Enter a duration between 1 and 10080 minutes.')
      db.exec('BEGIN IMMEDIATE')
      db.prepare('INSERT INTO posts VALUES(?,?,?,?,?,?,?,?,?,?,?,?)').run(key,board,me,user.name,title,body,tag,place,company,link,start,now)
      if(board==='events')db.prepare('INSERT INTO durations VALUES(?,?)').run(key,minutes)
      db.exec('COMMIT')
    }else return fail('Unknown action.')
    return json({id:key},201)
  }catch(error){
    console.error('Community board failure',error?.code||error?.name)
    return fail('Could not load the community board. Please try again.',503)
  }finally{db?.close()}
}
export async function GET(req){return run(req,false)}
export async function POST(req){return run(req,true)}
