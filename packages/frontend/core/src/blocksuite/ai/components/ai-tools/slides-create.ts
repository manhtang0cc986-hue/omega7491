import { getEmbedLinkedDocIcons } from '@blocksuite/affine/blocks/embed-doc';
import type { ColorScheme } from '@blocksuite/affine/model';
import { DocModeProvider } from '@blocksuite/affine/shared/services';
import { unsafeCSSVarV2 } from '@blocksuite/affine/shared/theme';
import type { EditorHost } from '@blocksuite/affine/std';
import type { NotificationService } from '@blocksuite/affine-shared/services';
import { PresentationIcon, ToolIcon } from '@blocksuite/icons/lit';
import { css, html } from 'lit';
import { property, state } from 'lit/decorators.js';

import { insertSlidesToCanvas } from '../../slides/insert-slides';
import type { TemplateImage } from '../../slides/template';
import { ArtifactTool } from './artifact-tool';
import type { ToolError } from './type';

interface SlidesCreateToolCall {
  type: 'tool-call';
  toolCallId: string;
  toolName: string;
  args: { title: string };
}

interface SuccessSlidesResult {
  title: string;
  outline: string;
  pageCount: number;
}

interface SlidesCreateToolResult {
  type: 'tool-result';
  toolCallId: string;
  toolName: string;
  args: { title: string };
  result: SuccessSlidesResult | ToolError | null;
}

/**
 * Chat tool card for Frame PPT outline: preview + insert to edgeless canvas.
 */
export class SlidesCreateTool extends ArtifactTool<
  SlidesCreateToolCall | SlidesCreateToolResult
> {
  static override styles = css`
    .slides-create-result-preview {
      height: 100%;
      min-height: 280px;
      box-sizing: border-box;
    }

    .slides-create-insert {
      background: transparent;
      border-radius: 8px;
      border: 1px solid ${unsafeCSSVarV2('button/innerBlackBorder')};
      cursor: pointer;
      font-size: 15px;
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 0 8px;
      height: 32px;
      font-weight: 500;
    }

    .slides-create-insert:hover {
      background: ${unsafeCSSVarV2('switch/buttonBackground/hover')};
    }

    .slides-create-insert:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }
  `;

  @property({ attribute: false })
  accessor host: EditorHost | null | undefined;

  @property({ attribute: false })
  accessor notificationService!: NotificationService;

  @state()
  private accessor _contents: unknown[] = [];

  @state()
  private accessor _images: TemplateImage[][] = [];

  @state()
  private accessor _inserting = false;

  private readonly _previewCtx = {
    get: () => ({
      contents: this._contents,
      images: this._images,
    }),
    set: (data: Record<string, unknown>) => {
      if (Array.isArray(data.contents)) {
        this._contents = data.contents;
      }
      if (Array.isArray(data.images)) {
        this._images = data.images as TemplateImage[][];
      }
      this.refreshPreviewPanel();
    },
  };

  protected getBanner(theme: ColorScheme) {
    const { LinkedDocEmptyBanner } = getEmbedLinkedDocIcons(
      theme,
      'page',
      'horizontal'
    );
    return LinkedDocEmptyBanner;
  }

  protected getCardMeta() {
    const pageCount =
      this.data.type === 'tool-result' &&
      this.data.result &&
      'pageCount' in this.data.result
        ? this.data.result.pageCount
        : undefined;
    return {
      title: pageCount
        ? `${this.data.args.title} (${pageCount} pages)`
        : this.data.args.title,
      className: 'slides-create-result',
    };
  }

  protected override getIcon() {
    return PresentationIcon();
  }

  private getSuccessResult(): SuccessSlidesResult | null {
    if (this.data.type !== 'tool-result' || !this.data.result) {
      return null;
    }
    if ('outline' in this.data.result) {
      return this.data.result;
    }
    return null;
  }

  protected override getPreviewContent() {
    const success = this.getSuccessResult();
    if (!success || !this.host) {
      return html``;
    }

    return html`<div class="slides-create-result-preview">
      <ai-slides-renderer
        .host=${this.host}
        .ctx=${this._previewCtx}
        .text=${success.outline}
      ></ai-slides-renderer>
    </div>`;
  }

  protected override getPreviewControls() {
    const success = this.getSuccessResult();
    if (!success || this.data.type === 'tool-call') {
      return undefined;
    }

    const insert = async () => {
      if (!this.host) {
        this.notificationService.toast('Open a document to insert slides');
        return;
      }
      if (!this._contents.length) {
        this.notificationService.toast(
          'Preview is still building, try again in a moment'
        );
        return;
      }
      this._inserting = true;
      try {
        const wasPageMode =
          this.host.std.get(DocModeProvider).getEditorMode() !== 'edgeless';
        const count = await insertSlidesToCanvas(
          this.host,
          this._contents,
          this._images
        );
        this.notificationService.toast(
          wasPageMode
            ? `Switched to edgeless and inserted ${count} Frame slides`
            : `Inserted ${count} Frame slides — use Start presentation to play`
        );
      } catch (e) {
        console.error(e);
        const message =
          e instanceof Error &&
          e.message.includes('Edgeless canvas is not available')
            ? 'Open an edgeless document to insert Frame slides'
            : 'Failed to insert slides';
        this.notificationService.toast(message);
      } finally {
        this._inserting = false;
      }
    };

    return html`
      <button
        class="slides-create-insert"
        ?disabled=${this._inserting}
        @click=${insert}
      >
        ${PresentationIcon({
          width: '20',
          height: '20',
          style: `color: ${unsafeCSSVarV2('icon/primary')}`,
        })}
        ${this._inserting ? 'Inserting...' : 'Insert to canvas'}
      </button>
    `;
  }

  protected override getErrorTemplate() {
    if (
      this.data.type === 'tool-result' &&
      this.data.result &&
      'type' in this.data.result &&
      (this.data.result as ToolError).type === 'error'
    ) {
      return html`<tool-call-failed
        .name=${'Slides create failed'}
        .icon=${ToolIcon()}
      ></tool-call-failed>`;
    }
    return null;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'slides-create-tool': SlidesCreateTool;
  }
}
