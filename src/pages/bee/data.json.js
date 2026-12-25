// What the panel shows: every product, post and photo in the words the site uses now.
import { forPanel } from '../../data/live.js';
export const GET = async () => {
  const data = await forPanel();
  return new Response(JSON.stringify(data), { status: data ? 200 : 503, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-robots-tag': 'noindex' } });
};
