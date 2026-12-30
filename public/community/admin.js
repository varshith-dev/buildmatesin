import {initializeApp} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js'
import {getAuth, GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged, inMemoryPersistence, setPersistence} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js'
const element = id => document.getElementById(id)
const status = element('status')
const main = document.querySelector('main')
const app = initializeApp(await (await fetch('/api/owner?config')).json(),'community-owner')
const auth = getAuth(app)
await setPersistence(auth, inMemoryPersistence)
const feed = element('feed')
let generation = 0
async function request(change) {
  const headers = {Authorization:'Bearer '+await auth.currentUser.getIdToken(),'Content-Type':'application/json'}
  const result = await fetch('/api/owner',{headers,method:change?'POST':'GET',body:JSON.stringify(change),redirect:'error',cache:'no-store'})
  if (!result.ok) throw Error(result.status===403?'Owner account required.':'Could not reach the community database.')
  return result.json()
}
async function refresh() {
  const version = ++generation
  main.hidden = true
  feed.replaceChildren()
  if (!auth.currentUser) return
  status.textContent = 'Checking access…'
  try {
    const {posts} = await request()
    if (version !== generation) return
    for (const post of posts) {
      const row = document.createElement('article')
      const label = document.createElement('span')
      const title = document.createElement('b')
      title.textContent = post.title
      const info = document.createElement('div')
      info.textContent = [post.board,post.name,post.hidden?'Hidden':'Visible'].join(' · ')
      const body = document.createElement('p')
      body.textContent = post.body
      label.append(title,info,body)
      const action = document.createElement('button')
      action.textContent = post.hidden ? 'Restore' : 'Hide'
      action.onclick = async () => {
        action.disabled = true
        try { await request({id:post.id,hidden:!post.hidden}); await refresh() }
        catch { status.textContent='Update failed. Refresh to check visibility.'; action.disabled=false }
      }
      row.append(label,action)
      feed.append(row)
    }
    status.textContent = 'Signed in as owner · '+posts.length+' posts · '+posts.filter(p=>p.hidden).length+' hidden'
    main.hidden = false
  } catch (error) {
    if (version === generation) status.textContent = error.message
  }
}
element('login').onclick = async () => {
  try { await signInWithPopup(auth,new GoogleAuthProvider()) }
  catch { status.textContent = 'Sign-in was interrupted. Allow pop-ups and try again.' }
}
element('logout').onclick = () => signOut(auth)
element('refresh').onclick = refresh
onAuthStateChanged(auth,user => {
  element('login').disabled = false
  element('login').hidden = !!user
  element('logout').hidden = !user
  status.textContent = user ? '' : 'Use the project owner account.'
  refresh()
})
