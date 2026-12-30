import { DatabaseSync } from 'node:sqlite'
import { mkdirSync } from 'node:fs'
import { join } from 'node:path'
export function database(){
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
  db.exec("CREATE TABLE IF NOT EXISTS hidden_posts(id TEXT PRIMARY KEY REFERENCES posts(id) ON DELETE CASCADE)")
  return db
}
