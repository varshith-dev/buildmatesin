import {initializeApp} from 'firebase/app'
import {getAuth} from 'firebase/auth'
import {getFirestore} from 'firebase/firestore/lite'
async function start(){
  const config=await (await fetch('/api/owner?config')).json()
  if(config.projectId!=='buildmates-hyderabad') throw Error('Firebase unavailable')
  const app=initializeApp(config)
  const auth=getAuth(app)
  await auth.authStateReady()
  return {auth,db:getFirestore(app)}
}
let ready:ReturnType<typeof start>|undefined
export function firebase(){return ready??=start()}
