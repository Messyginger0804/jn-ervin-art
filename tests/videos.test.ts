import { describe, it, expect } from 'vitest';
import videos from '../src/data/videos.json';
import { VideosSchema, VideoSchema } from '../src/data/schema';

describe('videos.json contract', () => {
  it('passes the schema', () => {
    expect(VideosSchema.safeParse(videos).success).toBe(true);
  });
  it('has unique ids', () => {
    const ids = videos.map((v) => v.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
  it('every short has kind "short" (and vice versa)', () => {
    for (const v of videos) expect(v.category === 'short').toBe(v.kind === 'short');
  });
  it('rejects a record missing id', () => {
    const { id: _id, ...noId } = videos[0]!;
    expect(VideoSchema.safeParse(noId).success).toBe(false);
  });
});
