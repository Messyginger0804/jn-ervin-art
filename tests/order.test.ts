import { describe, it, expect } from 'vitest';
import { performancesByYear, partOrder } from '../src/lib/videos';

describe('part ordering', () => {
  it('2023 Fall program clips run Part 1, 2, 3', () => {
    const items = performancesByYear.find(([y]) => y === 2023)![1];
    const parts = items.map((v) => v.displayTitle?.match(/Part (\d+)$/)?.[1]).filter(Boolean);
    expect(parts).toEqual(['1', '2', '3']);
  });
  it('partOrder sorts a numbered run ascending and leaves other items alone', () => {
    const mk = (id: string, t: string, d: string) => ({ id, displayTitle: t, title: t, publishedISO: d }) as never;
    const out = partOrder([mk('x', 'Other', '2023-12-01T00:00:00+00:00'), mk('c', 'Show — Part 3', '2023-10-06T00:00:03+00:00'), mk('a', 'Show — Part 1', '2023-10-06T00:00:01+00:00'), mk('b', 'Show — Part 2', '2023-10-06T00:00:02+00:00')]);
    expect(out.map((v: { id: string }) => v.id)).toEqual(['x', 'a', 'b', 'c']);
  });
});
