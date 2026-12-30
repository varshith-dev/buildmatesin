import {initializeApp} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js'
import {getAuth, GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged, inMemoryPersistence, setPersistence} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js'
import {getFirestore, collection, query, orderBy, limit, getDocs, deleteDoc} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore-lite.js'

const element = id => document.getElementById(id)
const status = element('status')
const main = document.querySelector('main')
const app = initializeApp(await (await fetch('/__/firebase/init.json')).json())
const auth = getAuth(app)
await setPersistence(auth, inMemoryPersistence)
const db = getFirestore(app)
const groups = ['listings','enquiries']
let generation = 0

async function refresh() {
  const version = ++generation
  main.hidden = true
  for (const group of groups) element(group).replaceChildren()
  if (!auth.currentUser) return
  status.textContent = 'Checking access…'
  try {
    const snapshots = await Promise.all(groups.map(group =>
      getDocs(query(collection(db,group),orderBy('created','desc'),limit(30)))))
    if (version !== generation) return
    snapshots.forEach((snapshot,i) => {
      const box = element(groups[i])
      if (snapshot.empty) box.textContent = 'No '+groups[i]+' in this workspace.'
      snapshot.forEach(record => {
        const data = record.data()
        const row = document.createElement('article')
        if (i === 0) {
          const image = new Image()
          image.src = data.photo
          image.alt = ''
          row.append(image)
        }
        const label = document.createElement('span')
        label.textContent = i === 0 ? data.name+' · ₹'+data.price+' · '+record.id : data.message+' · Listing '+data.listing
        const remove = document.createElement('button')
        remove.textContent = 'Delete'
        remove.onclick = async () => {
          if (!confirm('Permanently delete this preview record?')) return
          try { await deleteDoc(record.ref); await refresh() }
          catch { status.textContent = 'Could not delete. Refresh to check the record.' }
        }
        row.append(label,remove)
        box.append(row)
      })
    })
    status.textContent = 'Google account verified. Showing the latest 30 records per section.'
    main.hidden = false
  } catch (error) {
    if (version === generation) status.textContent = error.code === 'permission-denied'
      ? 'Access is restricted to the project owner.' : 'Could not connect. Sign out and try again.'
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
