import { z } from 'zod';

export const VideoSchema = z.object({
  id: z.string().regex(/^[A-Za-z0-9_-]{11}$/),
  title: z.string().min(1),
  displayTitle: z.string().min(1).optional(),
  kind: z.enum(['video', 'short']),
  publishedISO: z.string().nullable(),
  durationText: z.string().nullable(),
  category: z.enum(['performance', 'lesson', 'short', 'other']),
  event: z.string().nullable(),
  year: z.number().int().nullable(),
});
export type Video = z.infer<typeof VideoSchema>;
export const VideosSchema = z.array(VideoSchema);

export const PlaylistSchema = z.object({ id: z.string(), title: z.string(), videoCount: z.string() });
export const PlaylistsSchema = z.array(PlaylistSchema);
