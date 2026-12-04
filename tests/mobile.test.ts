import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';

const css = readFileSync('src/styles/global.css', 'utf8');
const base = readFileSync('src/layouts/Base.astro', 'utf8');
const gl = readFileSync('src/scripts/hero-gl.ts', 'utf8');
// Source-level guards only: they catch a rule being dropped or edited away. The runtime proof
// (no overflow, 0 targets under 44px at 320-768, desktop unchanged) is the Playwright audit run against the built site.
function block(header: RegExp): string {
  const m = header.exec(css);
  if (!m) return '';
  let depth = 0;
  for (let i = m.index + m[0].length - 1; i < css.length; i++) {
    if (css[i] === '{') depth++;
    else if (css[i] === '}' && --depth === 0) return css.slice(m.index, i + 1);
  }
  return '';
}
const touchBlock = block(/@media \(max-width: 1023px\), \(pointer: coarse\) \{/);
const tabBlock = block(/@media \(min-width: 1024px\) and \(pointer: coarse\) \{/);

describe('mobile rules', () => {
  it('viewport covers notch and css respects safe-area insets', () => {
    expect(base).toContain('viewport-fit=cover');
    expect(css).toContain('env(safe-area-inset-left)');
  });
  it('touch block gives nav, CTA, close button and date label 44px targets and 16px text', () => {
    expect(touchBlock).toMatch(/\.subnav a[^}]*min-height: 44px/);
    expect(touchBlock).toMatch(/\.ad__cta[^}]*min-height: 44px/);
    expect(touchBlock).toMatch(/\.ad__x[^}]*2\.75rem/);
    expect(touchBlock).toMatch(/\.card__date[^}]*font-size: 1rem/);
  });
  it('copy is at least 16px and labels at least 12px on touch (footer credit, ad badge)', () => {
    expect(touchBlock).toMatch(/\.site-footer__credit[^}]*font-size: 1rem/);
    expect(touchBlock).toMatch(/\.ad__badge[^}]*font-size: \.75rem/);
  });
  it('ad tab is a 44px target on coarse pointers at desktop widths', () => {
    expect(tabBlock).toMatch(/\.ad--side \.ad__tab[^}]*min-width: 44px/);
    expect(tabBlock).toMatch(/\.ad--side \.ad__tab[^}]*min-height: 44px/);
  });
  it('guards against a re-added orientationchange listener in hero GL', () => {
    expect(gl).not.toContain('orientationchange');
  });
  it('hero GL caps pixel ratio to 1 on coarse pointers', () => {
    expect(gl).toMatch(/coarse\.matches \? 1 : 1\.5/);
  });
  it('subnav fades clipped links into each edge via a scroll-driven mask, only on sides with hidden links', () => {
    const bar = /\.subnav \{[^}]*\}/.exec(css)?.[0] ?? '';
    const list = /\.subnav ul \{[^}]*\}/.exec(css)?.[0] ?? '';
    expect(bar).not.toContain('overflow-x');
    expect(list).toContain('overflow-x: auto');
    expect(list).toMatch(/mask-image:[^;]*var\(--sn-l\)[^;]*var\(--sn-r\)/);
    expect(list).toMatch(/animation-timeline: scroll\(self inline\)/);
    expect(list).toContain('animation-range: 0% 3rem, calc(100% - 3rem) 100%;');
    expect(css).toMatch(/@property --sn-l/);
    expect(css).toMatch(/@supports not \(animation-timeline: scroll\(\)\)/);
  });
  it('hero shader keeps its original highp precision line (three picks the real precision; fp16 breaks the hash)', () => {
    expect(gl).toContain('const FRAG = `precision highp float;');
    expect(gl).not.toContain('mediump');
  });
  it('footer links stay inline so running-text line spacing is unchanged', () => {
    expect(touchBlock).not.toMatch(/\.site-footer a[^}]*display:\s*inline-block/);
    expect(touchBlock).toMatch(/\.site-footer a[^}]*padding-block/);
  });
});
