type SlideRecord = {
  page: number;
  type: string;
  content: string;
};

function parseNdJsonLines(text: string): SlideRecord[] {
  const records: SlideRecord[] = [];

  for (const line of text.split('\n')) {
    const trimmed = line.trim();
    if (!trimmed.startsWith('{') || !trimmed.endsWith('}')) {
      continue;
    }
    try {
      const value = JSON.parse(trimmed) as Record<string, unknown>;
      if (
        typeof value.page !== 'number' ||
        typeof value.type !== 'string' ||
        typeof value.content !== 'string'
      ) {
        continue;
      }
      records.push({
        page: value.page,
        type: value.type,
        content: value.content,
      });
    } catch {
      // ignore malformed lines
    }
  }

  return records;
}

function isMostlyNdJson(text: string): boolean {
  const lines = text
    .split('\n')
    .map(line => line.trim())
    .filter(Boolean);
  if (!lines.length) {
    return false;
  }
  const ndJsonLineCount = lines.filter(
    line => line.startsWith('{') && line.endsWith('}')
  ).length;
  return ndJsonLineCount >= 3 && ndJsonLineCount / lines.length >= 0.5;
}

function pageToMarkdown(entries: SlideRecord[]): string {
  const pageTitle =
    entries.find(entry => entry.type === 'name')?.content ??
    entries.find(entry => entry.type === 'title')?.content ??
    'Untitled';

  const lines = [`# ${pageTitle}`];

  for (let index = 0; index < entries.length; index++) {
    const entry = entries[index];
    if (entry.type !== 'title') {
      continue;
    }

    lines.push(`## ${entry.content}`);
    index += 1;
    const contentLines: string[] = [];
    while (index < entries.length && entries[index].type === 'content') {
      contentLines.push(entries[index].content);
      index += 1;
    }
    index -= 1;

    lines.push(contentLines[0] ?? '');
    if (contentLines[1]) {
      lines.push(contentLines[1]);
    }
  }

  return lines.join('\n\n');
}

export function convertSlidesTextToMarkdown(text: string): string {
  const trimmed = text.trim();
  if (!trimmed || !isMostlyNdJson(trimmed)) {
    return text;
  }

  const records = parseNdJsonLines(trimmed);
  if (!records.length) {
    return text;
  }

  const pages = new Map<number, SlideRecord[]>();
  for (const record of records) {
    const group = pages.get(record.page) ?? [];
    group.push(record);
    pages.set(record.page, group);
  }

  return [...pages.keys()]
    .sort((a, b) => a - b)
    .map(page => pageToMarkdown(pages.get(page) ?? []))
    .join('\n\n');
}
