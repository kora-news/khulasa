#!/usr/bin/env node
/* خُلاصة — builder الفيد
   بيجيب أحدث بوستات/أخبار المصادر، بينضّفها، ويكتب feed.json بنفس شكل التطبيق:
   { updated_at, demo, pages:[...], posts:[{id,page_id,page_name,text,image,credit,url,time}] }
   من غير أي مكتبات خارجية — Node 20+ (fetch مدمج).
*/

const HOUR = 3600 * 1000;
const MAX_POSTS = 40;
const MAX_PER_SOURCE = 9;
const MAX_AGE_H = 96;
const TEXT_MAX = 330;

const SOURCES = [
  {
    id: 'goal', name: 'GOAL', label: 'GOAL', color: '#1D4ED8',
    url: 'https://www.goal.com/en/news', kind: 'goal'
  },
  {
    id: 'fabrizioromano', name: 'Fabrizio Romano', label: 'FR', color: '#1E40AF',
    url: 'https://thedailybriefing.io/', kind: 'rss',
    feed: 'https://thedailybriefing.io/feed'
  },
  {
    id: 'skysports', name: 'Sky Sports Football', label: 'SKY', color: '#B91C1C',
    url: 'https://www.skysports.com/football', kind: 'rss',
    feed: 'https://www.skysports.com/rss/11095'
  },
  {
    id: 'bbc', name: 'BBC Sport Football', label: 'BBC', color: '#B45309',
    url: 'https://www.bbc.com/sport/football', kind: 'rss',
    feed: 'https://feeds.bbci.co.uk/sport/football/rss.xml'
  },
  {
    id: 'espn', name: 'ESPN FC', label: 'ESPN', color: '#0E7490',
    url: 'https://www.espn.com/soccer/', kind: 'rss',
    feed: 'https://www.espn.com/espn/rss/soccer/news'
  }
];

const UA = 'Mozilla/5.0 (compatible; KhulasaFeed/1.0; +https://kora-news.github.io/khulasa/)';

/* ---------- helpers ---------- */
const ents = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
function decode(s) {
  return String(s || '')
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(parseInt(d, 10)))
    .replace(/&([a-z]+);/gi, (m, n) => (ents[n.toLowerCase()] ?? m));
}
function stripHtml(s) {
  return decode(String(s || '')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' '))
    .replace(/\s+/g, ' ')
    .trim();
}
function clip(s, max = TEXT_MAX) {
  s = String(s || '').trim();
  if (s.length <= max) return s;
  const cut = s.slice(0, max);
  const sp = cut.lastIndexOf(' ');
  return (sp > max * 0.6 ? cut.slice(0, sp) : cut).replace(/[,;:\-\s]+$/, '') + '…';
}
function tag(block, name) {
  const re = new RegExp('<' + name + '(?:\\s[^>]*)?>([\\s\\S]*?)</' + name + '>', 'i');
  const m = block.match(re);
  if (!m) return '';
  return decode(m[1].replace(/^<!\[CDATA\[/, '').replace(/\]\]>$/, '')).trim();
}
function imgFrom(block) {
  const cands = [];
  for (const m of block.matchAll(/<media:thumbnail[^>]*url="([^"]+)"/gi)) cands.push(m[1]);
  for (const m of block.matchAll(/<media:content[^>]*url="([^"]+)"[^>]*>/gi)) {
    if (/type="image|medium="image/i.test(m[0]) || /\.(jpe?g|png|webp)(\?|$)/i.test(m[1])) cands.push(m[1]);
  }
  for (const m of block.matchAll(/<enclosure[^>]*url="([^"]+)"[^>]*>/gi)) {
/* خُلاصة — builder الفيد
   بيجيب أحدث بوستات/أخبار المصادر، بينضّفها، ويكتب feed.json بنفس شكل التطبيق:
   { updated_at, demo, pages:[...], posts:[{id,page_id,page_name,text,image,credit,url,time}] }
   من غير أي مكتبات خارجية — Node 20+ (fetch مدمج).
*/

const HOUR = 3600 * 1000;
const MAX_POSTS = 40;
const MAX_PER_SOURCE = 9;
const MAX_AGE_H = 96;
const TEXT_MAX = 330;

const SOURCES = [
  {
    id: 'goal', name: 'GOAL', label: 'GOAL', color: '#1D4ED8',
    url: 'https://www.goal.com/en/news', kind: 'goal'
  },
  {
    id: 'fabrizioromano', name: 'Fabrizio Romano', label: 'FR', color: '#1E40AF',
    url: 'https://thedailybriefing.io/', kind: 'rss',
    feed: 'https://thedailybriefing.io/feed'
  },
  {
    id: 'skysports', name: 'Sky Sports Football', label: 'SKY', color: '#B91C1C',
    url: 'https://www.skysports.com/football', kind: 'rss',
    feed: 'https://www.skysports.com/rss/11095'
  },
  {
    id: 'bbc', name: 'BBC Sport Football', label: 'BBC', color: '#B45309',
    url: 'https://www.bbc.com/sport/football', kind: 'rss',
    feed: 'https://feeds.bbci.co.uk/sport/football/rss.xml'
  },
  {
    id: 'espn', name: 'ESPN FC', label: 'ESPN', color: '#0E7490',
    url: 'https://www.espn.com/soccer/', kind: 'rss',
    feed: 'https://www.espn.com/espn/rss/soccer/news'
  }
];

const UA = 'Mozilla/5.0 (compatible; KhulasaFeed/1.0; +https://kora-news.github.io/khulasa/)';

/* ---------- helpers ---------- */
const ents = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
function decode(s) {
  return String(s || '')
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(parseInt(d, 10)))
    .replace(/&([a-z]+);/gi, (m, n) => (ents[n.toLowerCase()] ?? m));
}
function stripHtml(s) {
  return decode(String(s || '')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' '))
    .replace(/\s+/g, ' ')
    .trim();
}
function clip(s, max = TEXT_MAX) {
  s = String(s || '').trim();
  if (s.length <= max) return s;
  const cut = s.slice(0, max);
  const sp = cut.lastIndexOf(' ');
  return (sp > max * 0.6 ? cut.slice(0, sp) : cut).replace(/[,;:\-\s]+$/, '') + '…';
}
function tag(block, name) {
  const re = new RegExp('<' + name + '(?:\\s[^>]*)?>([\\s\\S]*?)</' + name + '>', 'i');
  const m = block.match(re);
  if (!m) return '';
  return decode(m[1].replace(/^<!\[CDATA\[/, '').replace(/\]\]>$/, '')).trim();
}
function imgFrom(block) {
  const cands = [];
  for (const m of block.matchAll(/<media:thumbnail[^>]*url="([^"]+)"/gi)) cands.push(m[1]);
  for (const m of block.matchAll(/<media:content[^>]*url="([^"]+)"[^>]*>/gi)) {
    if (/type="image|medium="image/i.test(m[0]) || /\.(jpe?g|png|webp)(\?|$)/i.test(m[1])) cands.push(m[1]);
  }
  for (const m of block.matchAll(/<enclosure[^>]*url="([^"]+)"[^>]*>/gi)) {
    if (/type="image/i.test(m[0]) || /\.(jpe?g|png|webp)(\?|$)/i.test(m[1])) cands.push(m[1]);
  }
  const desc = tag(block, 'description') || tag(block, 'content:encoded');
  const im = String(desc).match(/<img[^>]+src=["']([^"']+)["']/i);
  if (im) cands.push(im[1]);
  const ok = cands.find((u) => /^https?:\/\//i.test(decode(u)));
  return ok ? decode(ok) : null;
}
function idFor(sourceId, url) {
  let h = 2166136261;
  for (let i = 0; i < url.length; i++) { h ^= url.charCodeAt(i); h = Math.imul(h, 16777619); }
  return sourceId + '-' + (h >>> 0).toString(36);
}
function cleanUrl(u) {
  if (!u) return u;
  try {
    const x = new URL(u);
    for (const k of [...x.searchParams.keys()]) {
      if (/^(at_|utm_)/i.test(k) || /^(ito|ns_|cmp|fbclid|ref)$/i.test(k)) x.searchParams.delete(k);
    }
    return x.toString().replace('/ace/standard/240/', '/ace/standard/1024/');
  } catch { return u; }
}
function noisy(title) {
  return /\b(quiz|quizzes|who am i|brainteaser|five in five|crossword|wordle)\b/i.test(title || '');
}
function absolute(u, base) {
  if (!u) return null;
  try { return new URL(u, base).toString(); } catch { return null; }
}
async function get(url, opts = {}) {
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), opts.timeout || 20000);
  try {
    const res = await fetch(url, {
      signal: ctl.signal,
      redirect: 'follow',
      headers: {
        'user-agent': UA,
        'accept': opts.accept || 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'accept-language': 'en,ar;q=0.8'
      }
    });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    return await res.text();
  } finally { clearTimeout(t); }
}

/* ---------- sources ---------- */
function postText(title, teaser) {
  const t = stripHtml(title).replace(/[.\s]+$/, '');
  const b = stripHtml(teaser);
  if (!b) return clip(t + '.');
  if (b.toLowerCase().startsWith(t.toLowerCase().slice(0, 40))) return clip(b);
  return clip(t + '. ' + b);
}

async function fromGoal(src) {
  const html = await get(src.url);
  const m = html.match(/<script id="__NEXT_DATA__" type="application\/json">([\s\S]*?)<\/script>/);
  if (!m) throw new Error('no __NEXT_DATA__');
  const data = JSON.parse(m[1]);
  const cards = data?.props?.pageProps?.content?.newsArchive?.news?.cards;
  if (!Array.isArray(cards)) throw new Error('no cards');
  return cards.map((c) => {
    const url = absolute(c.url, 'https://www.goal.com');
    if (!url || !c.title || noisy(c.title)) return null;
    return {
      id: idFor(src.id, url),
      page_id: src.id,
      page_name: src.name,
      text: postText(c.title, c.teaser),
      image: c.image?.image?.src ? cleanUrl(absolute(c.image.image.src, 'https://www.goal.com')) : null,
      credit: c.image?.credit ? 'الصورة: ' + c.image.credit : '',
      url: cleanUrl(url),
      time: c.publishTime || null
    };
  }).filter(Boolean);
}

async function fromRss(src) {
  const xml = await get(src.feed);
  let entries = [...xml.matchAll(/<item(?:\s[^>]*)?>([\s\S]*?)<\/item>/gi)].map((m) => m[1]);
  if (!entries.length) entries = [...xml.matchAll(/<entry(?:\s[^>]*)?>([\s\S]*?)<\/entry>/gi)].map((m) => m[1]);
  return entries.map((b) => {
    const title = tag(b, 'title');
    let link = tag(b, 'link');
    if (!link) {
      const alt = b.match(/<link[^>]*rel="alternate"[^>]*href="([^"]+)"/i);
      if (alt) link = decode(alt[1]);
    }
    const url = absolute(link, src.url);
    if (!url || !title || noisy(title)) return null;
    const desc = tag(b, 'description') || tag(b, 'summary') || tag(b, 'content:encoded') || tag(b, 'content');
    const date = tag(b, 'pubDate') || tag(b, 'published') || tag(b, 'updated') || tag(b, 'dc:date');
    return {
      id: idFor(src.id, url),
      page_id: src.id,
      page_name: src.name,
      text: postText(title, desc),
      image: cleanUrl(imgFrom(b)),
      credit: '',
      url: cleanUrl(url),
      time: date || null
    };
  }).filter(Boolean);
}

/* ---------- build ---------- */
async function main() {
  const now = Date.now();
  const pages = [];
  const posts = [];
  const report = [];

  for (const src of SOURCES) {
    pages.push({
      id: src.id, name: src.name, slug: src.id, label: src.label,
      color: src.color, url: src.url, avatar: null, followers: null, suggested: false
    });
    try {
      const raw = src.kind === 'goal' ? await fromGoal(src) : await fromRss(src);
      const kept = raw
        .map((p) => ({ ...p, time: p.time && !isNaN(Date.parse(p.time)) ? new Date(p.time).toISOString() : new Date().toISOString() }))
        .filter((p) => now - Date.parse(p.time) <= MAX_AGE_H * HOUR)
        .sort((a, b) => Date.parse(b.time) - Date.parse(a.time))
        .slice(0, MAX_PER_SOURCE);
      posts.push(...kept);
      report.push(`${src.id}: ${kept.length}/${raw.length}`);
    } catch (e) {
      report.push(`${src.id}: FAIL ${e.message}`);
    }
  }

  const seen = new Set();
  const finalPosts = posts
    .sort((a, b) => Date.parse(b.time) - Date.parse(a.time))
    .filter((p) => (seen.has(p.id) ? false : (seen.add(p.id), true)))
    .slice(0, MAX_POSTS);

  const feed = {
    demo: false,
    updated_at: new Date(now).toISOString(),
    note: 'بوستات حقيقية من المصادر الرسمية (GOAL، Fabrizio Romano، Sky Sports Football، BBC Sport، ESPN FC). البوست لوحده، من غير تعليقات ولا أرقام تفاعل، ومعه اسم المصدر ووقت النشر ولينك الأصل.',
    pages,
    posts: finalPosts
  };

  const out = process.argv[2] || 'feed.json';
  const { writeFileSync, readFileSync, existsSync } = await import('node:fs');
  let prev = null;
  if (existsSync(out)) {
    try { prev = JSON.parse(readFileSync(out, 'utf8')); } catch { prev = null; }
  }
  const same = prev
    && JSON.stringify(prev.posts) === JSON.stringify(finalPosts)
    && JSON.stringify(prev.pages) === JSON.stringify(pages);
  if (same) {
    console.log(report.join(' | '));
    console.log('unchanged: no new posts, feed.json left as is');
    return;
  }
  writeFileSync(out, JSON.stringify(feed, null, 1) + '\n', 'utf8');
  console.log(report.join(' | '));
  console.log('posts:', finalPosts.length, '->', out);
}

main().catch((e) => { console.error('FAILED', e); process.exit(1); });
