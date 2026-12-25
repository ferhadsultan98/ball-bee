// The hash for a new name and password of the panel; put it into src/data/db.js (GATE).
// It asks for both, so that they stay out of the command history:  node tools/gate.mjs
import { pbkdf2Sync } from 'node:crypto';
import { createInterface } from 'node:readline/promises';
const ask = createInterface({ input: process.stdin, output: process.stdout });
const name = await ask.question('Ad: '); const pass = await ask.question('Şifrə: '); ask.close();
console.log(pbkdf2Sync(`${name}\n${pass}`, 'balbee-panel', 300000, 32, 'sha256').toString('hex'));
