import fs from 'node:fs'
const uid = process.env.CRAFT_OWNER_UID
if (!/^[a-zA-Z0-9_-]{20,128}$/.test(uid || '')) throw Error('Set CRAFT_OWNER_UID to the verified Firebase Google user ID')
fs.writeFileSync('active.rules', fs.readFileSync('craft.rules','utf8').replace('OWNER_UID', uid))
