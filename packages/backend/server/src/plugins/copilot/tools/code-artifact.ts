import { Logger } from '@nestjs/common';
import { z } from 'zod';

import { toolError } from './error';
import { defineTool } from './tool';

type RunPromptText = (
  promptName: string,
  params: Record<string, unknown>
) => Promise<string>;

const logger = new Logger('CodeArtifactTool');
/**
 * A copilot tool that produces a completely self-contained HTML artifact.
 * The returned HTML must include <style> and <script> tags directly so that
 * it can be saved as a single .html file and opened in any browser with no
 * external dependencies.
 */
export const createCodeArtifactTool = (prompt: RunPromptText) => {
  return defineTool({
    description:
      'Generate a single-file HTML artifact (inline <style> and <script>) for apps, dashboards, or multi-slide HTML presentations. For HTML PPT / slide decks, the userPrompt must specify slide count, topics per slide, fullscreen layout, and keyboard prev/next navigation. The HTML must run when saved as .html and opened in a browser. Prefer Unsplash URLs for slide images. Do NOT reference external CSS/JS bundles except via CDN; avoid external images except Unsplash or data URIs.',
    inputSchema: z.object({
      /**
       * The <title> text that will appear in the browser tab.
       */
      title: z.string().describe('The title of the HTML page'),
      /**
       * The optimized user prompt
       */
      userPrompt: z
        .string()
        .describe(
          'The user description of the code artifact, will be used to generate the code artifact'
        ),
    }),
    execute: async ({ title, userPrompt }) => {
      try {
        const content = await prompt('Code Artifact', { content: userPrompt });
        // Remove surrounding ``` or ```html fences if present
        let stripped = content.trim();
        if (stripped.startsWith('```')) {
          const firstNewline = stripped.indexOf('\n');
          if (firstNewline !== -1) {
            stripped = stripped.slice(firstNewline + 1);
          }
          if (stripped.endsWith('```')) {
            stripped = stripped.slice(0, -3);
          }
        }
        return {
          title,
          html: stripped,
          size: stripped.length,
        };
      } catch (err: any) {
        logger.error(`Failed to compose code artifact (${title})`, err);
        return toolError('Code Artifact Failed', err.message ?? String(err));
      }
    },
  });
};
