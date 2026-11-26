import test from 'ava';

import { countSlidesPages } from './slides-create';

test('countSlidesPages counts ND-JSON pages', t => {
  const outline = [
    '{"page":1,"type":"name","content":"Cover"}',
    '{"page":2,"type":"name","content":"Intro"}',
    '{"page":3,"type":"name","content":"Summary"}',
  ].join('\n');
  t.is(countSlidesPages(outline), 3);
});

test('countSlidesPages falls back to markdown headings', t => {
  const outline = ['# Cover', '', '# Section 1', '', '# Section 2'].join('\n');
  t.is(countSlidesPages(outline), 3);
});

test('countSlidesPages returns at least one page for empty-ish input', t => {
  t.is(countSlidesPages('plain text without structure'), 1);
});
