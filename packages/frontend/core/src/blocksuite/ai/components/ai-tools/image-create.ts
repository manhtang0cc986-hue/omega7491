import { WithDisposable } from '@blocksuite/affine/global/lit';
import { ShadowlessElement } from '@blocksuite/affine/std';
import { ImageIcon, ToolIcon } from '@blocksuite/icons/lit';
import { css, html, nothing } from 'lit';
import { property } from 'lit/decorators.js';

import type { ToolError } from './type';

interface ImageCreateToolCall {
  type: 'tool-call';
  toolCallId: string;
  toolName: string;
  args: { prompt: string; quality?: string };
}

interface ImageCreateToolResult {
  type: 'tool-result';
  toolCallId: string;
  toolName: string;
  args: { prompt: string; quality?: string };
  result: { prompt: string; images: string[] } | ToolError | null;
}

export class ImageCreateTool extends WithDisposable(ShadowlessElement) {
  static override styles = css`
    .image-create-result {
      margin: 8px 0;
    }
  `;

  @property({ attribute: false })
  accessor data!: ImageCreateToolCall | ImageCreateToolResult;

  @property({ attribute: false })
  accessor width: number | undefined;

  private renderToolCall() {
    return html`
      <tool-call-card
        .name=${'Generating image...'}
        .icon=${ImageIcon()}
      ></tool-call-card>
    `;
  }

  private renderToolResult() {
    if (this.data.type !== 'tool-result') {
      return nothing;
    }
    const { result } = this.data;
    if (!result || result.type === 'error') {
      return html`
        <tool-call-failed
          .name=${'Image create failed'}
          .icon=${ToolIcon()}
        ></tool-call-failed>
      `;
    }
    return html`
      <div class="image-create-result">
        <chat-content-images
          .images=${result.images}
          .layout=${'row'}
        ></chat-content-images>
      </div>
    `;
  }

  protected override render() {
    const { data } = this;
    if (data.type === 'tool-call') {
      return this.renderToolCall();
    }
    if (data.type === 'tool-result') {
      return this.renderToolResult();
    }
    return nothing;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'image-create-tool': ImageCreateTool;
  }
}
