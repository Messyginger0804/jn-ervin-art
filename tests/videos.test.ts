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
  it('IMG 4310/4311/4314 are 2023 performances with display titles', () => {
    for (const id of ['ZVjiFuh6WC4', 'O2LBr9z0UN8', 'ZzDoLE1GJ7w']) {
      const v = VideosSchema.parse(videos).find((x) => x.id === id)!;
      expect(v.category).toBe('performance');
      expect(v.year).toBe(2023);
      expect(v.displayTitle).toMatch(/^Fall 2023 JNE Jags Performance/);
      expect(v.title).toMatch(/^IMG 43/);
    }
  });
  it('accepts an optional displayTitle and rejects an empty one', () => {
    const base = videos[0]!;
    expect(VideoSchema.safeParse({ ...base, displayTitle: 'X' }).success).toBe(true);
    expect(VideoSchema.safeParse({ ...base, displayTitle: '' }).success).toBe(false);
  });
});
