import { getSurfaceBlock } from '@blocksuite/affine/blocks/surface';
import { createTemplateJob } from '@blocksuite/affine/gfx/template';
import type { DocMode } from '@blocksuite/affine/model';
import { DocModeProvider } from '@blocksuite/affine/shared/services';
import type { EditorHost } from '@blocksuite/affine/std';
import { GfxControllerIdentifier } from '@blocksuite/affine/std/gfx';

import { getSurfaceElementFromEditor } from '../utils/selection-utils';
import type { TemplateImage } from './template';

export async function insertSlidesToCanvas(
  host: EditorHost,
  contents: unknown[],
  images: TemplateImage[][] = []
): Promise<number> {
  if (!contents.length) {
    throw new Error('No slide templates to insert');
  }

  const docModeService = host.std.get(DocModeProvider);
  const currentMode = docModeService.getEditorMode() || 'page';
  if (currentMode !== 'edgeless') {
    docModeService.setEditorMode('edgeless' as DocMode);
  }

  if (!getSurfaceBlock(host.store)) {
    throw new Error('Edgeless canvas is not available in this document');
  }

  for (let i = 0; i < contents.length; i++) {
    const image = images[i] || [];
    const content = contents[i];
    const job = createTemplateJob(host.std, 'template');

    await Promise.all(
      image.map(async ({ id, url }) => {
        const response = await fetch(url);
        const blob = await response.blob();
        job.job.assets.set(id, blob);
      })
    );

    await job.insertTemplate(content);
  }

  getSurfaceElementFromEditor(host)?.refresh();

  try {
    host.std.get(GfxControllerIdentifier).fitToScreen();
  } catch {
    // Gfx may be unavailable in some embedded hosts.
  }

  return contents.length;
}
