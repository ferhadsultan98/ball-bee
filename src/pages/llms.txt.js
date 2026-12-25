// A plain summary of the site for AI assistants that look for one. Google says it does not use this file;
// it costs nothing and is written from the same texts and prices as the pages.
import { FACEBOOK, INSTAGRAM, PHONE_LABEL, POSTS, PRODUCTS, TOPICS, UPDATED, copy, post, product, url } from '../content/index.js';
const at = (p) => `https://balbee.az${p}`;
const item = (name, href, text) => `- [${name}](${at(href)}): ${text}`;
export const GET = () => { const c = copy.en; return new Response(`# BalBee

> ${c.about.description} ${c.home.lead}

- Brand: BalBee (BalBee Arıçılıq), an apiary in Aghstafa district, Azerbaijan
- Address: ${c.place.address}, Azerbaijan
- Orders: WhatsApp and phone ${PHONE_LABEL}
- Instagram: ${INSTAGRAM}
- Facebook: ${FACEBOOK}
- Languages: Azerbaijani (${at('/az')}), English (${at('/en')}), Russian (${at('/ru')})
- Prices are in Azerbaijani manat (₼, AZN), as of ${UPDATED}
- ${c.products.note.split('. ')[0]}.

## Products

${PRODUCTS.map((x) => product('en', x)).map((p) => item(`${p.full ?? p.name}, ${p.size}, ${p.price} ₼`, url('en', 'products', p.slug), p.about.join(' '))).join('\n')}

## About honey

${TOPICS.map((k) => item(c.learn[k].t, url('en', 'learn', k), c.learn[k].lead)).join('\n')}

## Journal

${POSTS.map((x) => post('en', x)).map((p) => item(p.t, p.href, p.lead ?? p.excerpt)).join('\n')}

## Pages

${item(c.nav.about, url('en', 'about'), c.about.description)}
${item(c.nav.contact, url('en', 'contact'), c.contact.lead)}
`, { headers: { 'content-type': 'text/plain; charset=utf-8' } }); };
