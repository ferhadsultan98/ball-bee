// One line per visit for the panel: when, from which country and city, on what device.
// The database can be read by anyone, so the address (IP) of the visitor is not written down.
import { DB } from '../../data/db.js';
export const POST = async ({ request, locals }) => {
  const agent = (request.headers.get('user-agent') ?? '').slice(0, 220);
  if (!agent || /bot|crawl|spider|slurp|headless|lighthouse|preview/i.test(agent)) return new Response(null, { status: 204 });
  const geo = locals.netlify?.context?.geo ?? {};
  const row = { country: geo.country?.name ?? '', region: geo.subdivision?.name ?? '', city: geo.city ?? '', timestamp: new Date().toISOString(), userAgent: agent };
  try { await fetch(`${DB}/visitorIPs.json`, { method: 'POST', body: JSON.stringify(row), signal: AbortSignal.timeout(4000) }); } catch {}
  return new Response(null, { status: 204 });
};
