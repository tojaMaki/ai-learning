// Encrypts the course and writes index.html. Run: bun build.js
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import course from './private/course.js';

const at = p => new URL(p, import.meta.url);
const b64 = b => Buffer.from(b).toString('base64');
const ITERATIONS = 1_000_000;

if (!existsSync(at('private/password.txt'))) {
  const abc = 'abcdefghjkmnpqrstuvwxyz23456789'; // 31 characters; no look-alikes
  let s = '';
  while (s.length < 16) for (const b of crypto.getRandomValues(new Uint8Array(32))) if (b < 248 && s.length < 16) s += abc[b % 31];
  writeFileSync(at('private/password.txt'), s.match(/.{4}/g).join('-') + '\n');
}
const password = readFileSync(at('private/password.txt'), 'utf8').trim();
if (password.length < 14) throw new Error('Use a password of at least 14 characters: anyone can download the page and guess offline.');

const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveKey']);
const key = await crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: ITERATIONS }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt']);
const data = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(JSON.stringify(course)));
const enc = JSON.stringify({ iterations: ITERATIONS, salt: b64(salt), iv: b64(iv), data: b64(data) });

const page = readFileSync(at('src/app.html'), 'utf8');
if (page.split('/*ENC*/null').length !== 2) throw new Error('src/app.html needs exactly one /*ENC*/null');
writeFileSync(at('index.html'), page.replace('/*ENC*/null', () => enc));
console.log('Built index.html');
