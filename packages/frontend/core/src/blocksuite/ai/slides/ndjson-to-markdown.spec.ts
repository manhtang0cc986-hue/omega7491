import { describe, expect, it } from 'vitest';

import { convertSlidesTextToMarkdown } from './ndjson-to-markdown';

describe('convertSlidesTextToMarkdown', () => {
  it('returns markdown unchanged when input is not ND-JSON', () => {
    const markdown = '# Slide\n\n## Section\n\nkeywords\n\ndescription';
    expect(convertSlidesTextToMarkdown(markdown)).toBe(markdown);
  });

  it('converts ND-JSON slide outline into markdown pages', () => {
    const input = [
      '{"page":1,"type":"name","content":"AFFiNE Overview"}',
      '{"page":1,"type":"title","content":"AFFiNE Overview"}',
      '{"page":1,"type":"content","content":"workspace, docs"}',
      '{"page":1,"type":"content","content":"A unified workspace for docs and whiteboards."}',
      '{"page":2,"type":"name","content":"Architecture"}',
      '{"page":2,"type":"title","content":"Core Modules"}',
      '{"page":2,"type":"content","content":"frontend, backend"}',
      '{"page":2,"type":"content","content":"Modular services and shared blocks."}',
    ].join('\n');

    expect(convertSlidesTextToMarkdown(input)).toBe(
      [
        '# AFFiNE Overview',
        '',
        '## AFFiNE Overview',
        '',
        'workspace, docs',
        '',
        'A unified workspace for docs and whiteboards.',
        '',
        '# Architecture',
        '',
        '## Core Modules',
        '',
        'frontend, backend',
        '',
        'Modular services and shared blocks.',
      ].join('\n')
    );
  });
});
