// Appends new video ids from the public channel RSS feed to src/data/videos.json
// with category "other" for manual curation. No API keys.
import { readFile, writeFile } from 'node:fs/promises';

const FEED = 'https://www.youtube.com/feeds/videos.xml?channel_id=UC7LUSqx75tCrY9-R3uSyyFw';
const file = new URL('../src/data/videos.json', import.meta.url);
const decode = (s) => s.replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');

const res = await fetch(FEED);
if (!res.ok) throw new Error(`Feed request failed: ${res.status}`);
const xml = await res.text();
const videos = JSON.parse(await readFile(file, 'utf8'));
const known = new Set(videos.map((v) => v.id));

let added = 0;
for (const [, entry] of xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)) {
  const id = /<yt:videoId>([^<]+)</.exec(entry)?.[1];
  const title = /<title>([^<]*)</.exec(entry)?.[1];
  const published = /<published>([^<]+)</.exec(entry)?.[1] ?? null;
  if (!id || !title || known.has(id)) continue;
  videos.push({ id, title: decode(title), kind: 'video', publishedISO: published, durationText: null, category: 'other', event: null, year: published ? Number(published.slice(0, 4)) : null });
  known.add(id);
  added++;
  console.log(`+ ${id} ${decode(title)}`);
}
if (added) await writeFile(file, JSON.stringify(videos, null, 2) + '\n');
console.log(added ? `Added ${added} video(s) as "other". Curate category/event/year by hand.` : 'No new videos.');
