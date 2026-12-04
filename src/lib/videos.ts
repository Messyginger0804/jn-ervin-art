import raw from '../data/videos.json';
import rawPlaylists from '../data/playlists.json';
import { VideosSchema, PlaylistsSchema, type Video } from '../data/schema';

// Validated at build: a malformed record fails the build.
export const videos: Video[] = VideosSchema.parse(raw);
export const playlists = PlaylistsSchema.parse(rawPlaylists);

export const watchUrl = (id: string) => `https://www.youtube.com/watch?v=${id}`;
export const shortUrl = (id: string) => `https://www.youtube.com/shorts/${id}`;
export const thumb = (id: string) => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
export const playlistUrl = (id: string) => `https://www.youtube.com/playlist?list=${id}`;

const sortKey = (v: Video) => v.publishedISO ?? `${v.year ?? 0}-01-01`;
export const newestFirst = (a: Video, b: Video) => sortKey(b).localeCompare(sortKey(a));

export const performances = videos.filter((v) => v.category === 'performance').sort(newestFirst);
export const lessons = videos.filter((v) => v.category === 'lesson').sort(newestFirst);
export const shorts = videos.filter((v) => v.category === 'short');
export const others = videos.filter((v) => v.category === 'other').sort(newestFirst);

export function formatDate(v: Video): string {
  if (!v.publishedISO) return v.year ? String(v.year) : '';
  return new Date(v.publishedISO).toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' });
}

const partNo = (v: Video): number | null => {
  const m = (v.displayTitle ?? '').match(/Part (\d+)$/);
  return m ? Number(m[1]) : null;
};

/** Newest-first list, except numbered "Part N" clips fill their own slots in ascending order. */
export function partOrder<T extends Video>(items: T[]): T[] {
  const slots = items.flatMap((v, i) => (partNo(v) === null ? [] : [i]));
  const parts = slots.map((i) => items[i]!).sort((a, b) => partNo(a)! - partNo(b)!);
  const out = [...items];
  slots.forEach((slot, k) => { out[slot] = parts[k]!; });
  return out;
}

export const performancesByYear = (() => {
  const m = new Map<number, Video[]>();
  for (const v of performances) m.set(v.year ?? 0, [...(m.get(v.year ?? 0) ?? []), v]);
  return [...m.entries()].sort((a, b) => b[0] - a[0]).map(([y, vs]) => [y, partOrder(vs)] as [number, Video[]]);
})();
