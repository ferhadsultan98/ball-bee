// After a change in the panel: Netlify forgets the finished pages, so that the next visitor gets the new ones.
import { purgeCache } from '@netlify/functions';
import { live } from '../../data/live.js';
export const POST = async () => {
  await live(true);
  try { await purgeCache({ tags: ['site'] }); } catch (e) { if (import.meta.env.PROD && process.env.NETLIFY) console.error('Purge failed:', e); return new Response('kept', { status: 202 }); }
  return new Response('fresh');
};
