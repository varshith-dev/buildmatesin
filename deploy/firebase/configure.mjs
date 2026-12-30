import fs from 'node:fs'
const uid = process.env.CRAFT_OWNER_UID
if (!/^[a-zA-Z0-9_-]{20,128}$/.test(uid || '')) throw Error('Set CRAFT_OWNER_UID to the verified Firebase Google user ID')
const reader = process.env.MAIL_READER_UID || ''
if (reader && (!/^[a-zA-Z0-9_-]{20,128}$/.test(reader) || reader === uid)) throw Error('Set MAIL_READER_UID from the install log')
fs.writeFileSync('active.rules', fs.readFileSync('craft.rules','utf8').replace('OWNER_UID', uid).replace("request.auth.uid=='MAIL_READER_UID'",reader ? "request.auth.uid=='"+reader+"'" : 'false'))
