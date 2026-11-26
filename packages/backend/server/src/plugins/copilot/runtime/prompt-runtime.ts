/* oxlint-disable import/no-cycle -- Prompt execution delegates to the capability runtime. */
import { forwardRef, Inject, Injectable } from '@nestjs/common';

import { CopilotPromptNotFound } from '../../../base';
import { BackendRuntimeProvider } from '../../../core/backend-runtime';
import { PromptService } from '../prompt/service';
import {
  type CopilotChatOptions,
  type CopilotProviderType,
  type CopilotStructuredOptions,
  type PromptMessage,
  type PromptParams,
} from '../providers/types';
import { selectByokTarget } from './byok-selection';
import { CapabilityRuntime } from './capability-runtime';
import type { RequiredStructuredOutputContract } from './contracts';
import { ImageResultHost } from './hosts/image-result-host';

type PromptRuntimeStructuredContract = RequiredStructuredOutputContract;

type PromptRuntimeStructuredProviderOptions = Omit<
  NonNullable<CopilotStructuredOptions>,
  'responseSchemaJson' | 'schemaHash'
>;

@Injectable()
export class PromptRuntime {
  constructor(
    private readonly prompts: PromptService,
    @Inject(forwardRef(() => CapabilityRuntime))
    private readonly runtime: Pick<
      CapabilityRuntime,
      'text' | 'generateStructuredValue' | 'streamImageArtifacts'
    >,
    private readonly backend: BackendRuntimeProvider,
    private readonly imageResults: ImageResultHost
  ) {}

  private async preparePrompt(
    promptName: string,
    params: PromptParams,
    options: {
      modelId?: string;
      prefer?: CopilotProviderType;
      appendMessages?: PromptMessage[];
    } = {}
  ) {
    const prompt = await this.prompts.get(promptName);
    if (!prompt) {
      throw new CopilotPromptNotFound({ name: promptName });
    }

    return {
      prompt,
      builtInRouteId: prompt.name,
      modelId: 'route-selected',
      finalMessages: [
        ...this.prompts.finish(prompt, params),
        ...(options.appendMessages ?? []),
      ],
      prefer: options.prefer,
    };
  }

  async runText(
    promptName: string,
    params: PromptParams,
    options: {
      modelId?: string;
      prefer?: CopilotProviderType;
      appendMessages?: PromptMessage[];
      providerOptions?: CopilotChatOptions;
    } = {}
  ) {
    const prepared = await this.preparePrompt(promptName, params, options);

    return await this.runtime.text(
      { modelId: prepared.modelId },
      prepared.finalMessages,
      {
        ...prepared.prompt.config,
        ...options.providerOptions,
        builtInRouteId: prepared.builtInRouteId,
      },
      { prefer: prepared.prefer }
    );
  }

  /**
   * Generates image(s) from a plain-text prompt, routed to a BYOK profile
   * whose declared capability actually supports image output (see
   * `selectByokTarget`) rather than whatever model a caller happens to have
   * selected for text chat. Returns persisted, publicly-fetchable blob URLs
   * — never raw base64 — since tool results are serialized as-is back into
   * the LLM's context.
   */
  async runImage(
    prompt: string,
    options: {
      providerOptions: CopilotChatOptions;
      quality?: string;
      seed?: number;
    }
  ): Promise<string[]> {
    const { user, workspace } = options.providerOptions ?? {};
    if (!user || !workspace) {
      throw new Error('Image generation requires a user and workspace');
    }

    const byokProfiles = await this.backend.listByokProfiles(workspace);
    const target = selectByokTarget(byokProfiles, 'image');
    if (!target.profileId || !target.modelId) {
      throw new Error(
        'No image-capable model is configured for this workspace'
      );
    }

    const messages: PromptMessage[] = [{ role: 'user', content: prompt }];
    const urls: string[] = [];
    for await (const artifact of this.runtime.streamImageArtifacts(
      { profileId: target.profileId, modelId: target.modelId },
      messages,
      {
        ...options.providerOptions,
        quality: options.quality,
        seed: options.seed,
      }
    )) {
      const url = await this.imageResults.persistNativeArtifact(
        user,
        workspace,
        artifact,
        { preferRealUrl: true }
      );
      if (url) urls.push(url);
    }
    return urls;
  }

  async runStructured(
    promptName: string,
    params: PromptParams,
    options: {
      responseContract: PromptRuntimeStructuredContract;
      modelId?: string;
      prefer?: CopilotProviderType;
      appendMessages?: PromptMessage[];
      providerOptions?: PromptRuntimeStructuredProviderOptions;
      strict?: boolean;
    }
  ) {
    const prepared = await this.preparePrompt(promptName, params, options);

    return await this.runtime.generateStructuredValue(
      { modelId: prepared.modelId },
      prepared.finalMessages,
      {
        ...prepared.prompt.config,
        ...options.providerOptions,
        builtInRouteId: prepared.builtInRouteId,
        responseSchemaJson: options.responseContract.responseSchemaJson,
        schemaHash: options.responseContract.schemaHash,
        strict: options.strict,
      },
      options.responseContract,
      { prefer: prepared.prefer }
    );
  }
}
