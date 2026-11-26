import { Logger } from '@nestjs/common';
import { z } from 'zod';

import { toolError } from './error';
import { defineTool } from './tool';

type RunPromptImage = (
  prompt: string,
  options?: { quality?: string; seed?: number }
) => Promise<string[]>;

const logger = new Logger('ImageCreateTool');

/**
 * Generates an image from a text prompt and returns persisted blob URLs the
 * chat UI can render inline.
 */
export const createImageCreateTool = (runImage: RunPromptImage) => {
  return defineTool({
    description:
      'Generate an actual image (photo, illustration, drawing, artwork) from a text description and show it inline in this chat. Use this ONLY when the user explicitly asks you to draw, generate, create, make, or show a picture/image/photo/illustration/artwork of something. Do NOT use this for: presentation slides or PPT decks (use slides_create instead), diagrams/flowcharts made of text or code, or when the user is just discussing an image conceptually without asking you to produce one. Returns one or more image URLs rendered directly in the chat message.',
    inputSchema: z.object({
      prompt: z
        .string()
        .describe(
          'A detailed, self-contained visual description of the image to generate — subject, style, composition, colors, mood. This prompt is sent to the image model in isolation with no chat history, so restate everything needed rather than using pronouns referring to earlier turns.'
        ),
      quality: z.enum(['standard', 'high']).optional(),
    }),
    execute: async ({ prompt, quality }) => {
      try {
        const images = await runImage(prompt, { quality });
        if (!images.length) {
          return toolError('Image Create Failed', 'No image was generated');
        }
        return { prompt, images };
      } catch (err: any) {
        logger.error(`Failed to create image (${prompt})`, err);
        return toolError('Image Create Failed', err.message ?? String(err));
      }
    },
  });
};
