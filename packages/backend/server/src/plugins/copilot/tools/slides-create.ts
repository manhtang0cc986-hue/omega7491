import { Logger } from '@nestjs/common';
import { z } from 'zod';

import { toolError } from './error';
import { defineTool } from './tool';

type RunPromptText = (
  promptName: string,
  params: Record<string, unknown>
) => Promise<string>;

const logger = new Logger('SlidesCreateTool');

export function countSlidesPages(outline: string): number {
  const pages = new Set<number>();
  for (const line of outline.split('\n')) {
    const trimmed = line.trim();
    if (!trimmed.startsWith('{')) continue;
    try {
      const value = JSON.parse(trimmed) as { page?: unknown };
      if (typeof value.page === 'number') {
        pages.add(value.page);
      }
    } catch {
      // ignore
    }
  }
  if (pages.size > 0) {
    return pages.size;
  }
  const headings = outline
    .split('\n')
    .filter(line => /^#\s+/.test(line.trim()));
  return Math.max(headings.length, 1);
}

/**
 * Generates an AFFiNE Frame presentation outline (ND-JSON / markdown)
 * that the chat UI can preview and insert onto the edgeless canvas.
 */
export const createSlidesCreateTool = (prompt: RunPromptText) => {
  return defineTool({
    description:
      'Create an AFFiNE Frame presentation (canvas PPT) outline from a topic or source content. Use this when the user wants slides, a PPT, a presentation deck, or Frame-based demo pages that can be inserted into the edgeless canvas. Do NOT use code_artifact for Frame canvas presentations. Returns an outline the client can preview and insert as Frames.',
    inputSchema: z.object({
      title: z.string().describe('Short presentation title'),
      userPrompt: z
        .string()
        .describe(
          'Topic and requirements for the presentation (audience, page count, language, key points). Include source content when available.'
        ),
    }),
    execute: async ({ title, userPrompt }) => {
      try {
        const outline = (
          await prompt('slides.outline', {
            content: `${title}\n\n${userPrompt}`,
          })
        ).trim();

        if (!outline) {
          return toolError(
            'Slides Create Failed',
            'Empty outline returned from model'
          );
        }

        return {
          title,
          outline,
          pageCount: countSlidesPages(outline),
        };
      } catch (err: any) {
        logger.error(`Failed to create slides (${title})`, err);
        return toolError('Slides Create Failed', err.message ?? String(err));
      }
    },
  });
};
