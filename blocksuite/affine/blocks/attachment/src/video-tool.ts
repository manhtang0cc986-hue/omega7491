import { openFilesWith } from '@blocksuite/affine-shared/utils';
import { QuickToolExtension } from '@blocksuite/affine-widget-edgeless-toolbar';
import { MoviePanelIcon } from '@blocksuite/icons/lit';
import { html } from 'lit';

import { addAttachments } from './utils.js';

export const videoQuickTool = QuickToolExtension('video', ({ block }) => {
  const pickVideo = async () => {
    const files = await openFilesWith('Videos');
    if (!files?.length) return;
    // `addAttachments` auto-embeds video files into the playable player view.
    await addAttachments(block.std, files);
  };

  return {
    content: html`<edgeless-tool-icon-button
      .tooltip=${'Video'}
      @click=${pickVideo}
    >
      ${MoviePanelIcon()}
    </edgeless-tool-icon-button>`,
  };
});
