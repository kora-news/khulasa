#!/usr/bin/env node
/**
 * يحوّل feed.json العادي لنسخة مشفّرة (feed.enc.json) عشان الفيد ما يبقاش مكشوف على لينك عام.
 *
 * الاستخدام:
 *   KHULASA_PASS='كلمة السر' node encrypt-feed.mjs feed.plain.json feed.json
 *
 * الملف الناتج شكله: { v:1, enc:true, kdf, iter, salt, iv, ct }
 * التطبيق بيسأل عن كلمة السر مرة واحدة على كل جهاز، وبعدها بيفك التشفير محليًا.
 * المفتاح نفسه مش بيتخزن في أي مكان غير على جهاز المستخدم.
 */
import { webcrypto as crypto } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';

const [, , inPath, outPath] = process.argv;
const pass = process.env.KHULASA_PASS;
const ITER = 150000;

if (!inPath || !outPath || !pass) {
  console.error("usage: KHULASA_PASS='...' node encrypt-feed.mjs <plain.json> <out.json>");
  process.exit(1);
}

const plain = await readFile(inPath, 'utf8');
JSON.parse(plain); // fail early on bad JSON

const salt = crypto.getRandomValues(new Uint8Array(16));
const iv = crypto.getRandomValues(new Uint8Array(12));

const baseKey = await crypto.subtle.importKey('raw', new TextEncoder().encode(pass), 'PBKDF2', false, ['deriveKey']);
const key = await crypto.subtle.deriveKey(
  { name: 'PBKDF2', salt, iterations: ITER, hash: 'SHA-256' },
  baseKey, { name: 'AES-GCM', length: 256 }, false, ['encrypt']
);
const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(plain));

const b64 = (buf) => Buffer.from(new Uint8Array(buf)).toString('base64');
const payload = {
  v: 1,
  enc: true,
  kdf: 'PBKDF2-SHA256',
  iter: ITER,
  salt: b64(salt),
  iv: b64(iv),
  ct: b64(ct)
};

await writeFile(outPath, JSON.stringify(payload));
console.log(`encrypted ${inPath} -> ${outPath} (${plain.length} bytes -> ${JSON.stringify(payload).length} bytes)`);
