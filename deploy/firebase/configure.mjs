import fs from 'node:fs';
const email = process.env.CRAFT_OWNER;
if (!/^[a-z0-9._+-]+@gmail\.com$/.test(email || '')) throw Error('Set CRAFT_OWNER to the verified owner Gmail address');
fs.writeFileSync('active.rules', fs.readFileSync('craft.rules','utf8').replace('OWNER_EMAIL', email));
