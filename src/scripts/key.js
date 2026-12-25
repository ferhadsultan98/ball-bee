// The key to the panel: Firebase gives one for an hour and a second one to renew it with.
import { RENEW, SIGN_IN } from '../data/db.js';
const NAME = 'balbee.key';
const read = () => { try { return JSON.parse(localStorage.getItem(NAME)); } catch { return null; } };
const keep = (id, renew, seconds) => localStorage.setItem(NAME, JSON.stringify({ id, renew, until: Date.now() + (Number(seconds) - 120) * 1000 }));
export const signOut = () => { localStorage.removeItem(NAME); location.assign('/login'); };

/** Returns nothing when it worked, otherwise what went wrong in Firebase's word. */
export const signIn = async (email, password) => {
  const r = await fetch(SIGN_IN, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email, password, returnSecureToken: true }) });
  const j = await r.json(); if (!r.ok) return j.error?.message ?? 'ERROR';
  keep(j.idToken, j.refreshToken, j.expiresIn); return '';
};

let going = null;
export const key = async () => {
  const k = read(); if (!k) { signOut(); throw new Error('signed out'); }
  if (Date.now() < k.until) return k.id;
  going ??= (async () => {
    const r = await fetch(RENEW, { method: 'POST', body: new URLSearchParams({ grant_type: 'refresh_token', refresh_token: k.renew }) });
    if (r.status === 400 || r.status === 403) { signOut(); throw new Error('signed out'); }
    if (!r.ok) throw new Error(r.status);
    const j = await r.json(); keep(j.id_token, j.refresh_token, j.expires_in); return j.id_token;
  })().finally(() => { going = null; });
  return going;
};
