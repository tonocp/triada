import { describe, expect, it } from 'vitest';
import html from '../../index.html?raw';
import manifestSource from '../../public/manifest.webmanifest?raw';
import tokens from './tokens.css?raw';

describe('theme background colour', () => {
  it('is the same in the tokens, the HTML theme-color and the web manifest', () => {
    const token = tokens.match(/--t-bg:\s*(#[0-9a-f]{6})/i)?.[1]?.toLowerCase();
    const meta = html.match(/name="theme-color" content="(#[0-9a-f]{6})"/i)?.[1];
    const manifest = JSON.parse(manifestSource) as Record<string, string>;

    expect(token).toBeDefined();
    expect(
      [meta, manifest.theme_color, manifest.background_color].map((colour) =>
        colour?.toLowerCase(),
      ),
    ).toEqual([token, token, token]);
  });
});
