import { createHash } from 'node:crypto';

import { Injectable } from '@nestjs/common';

import type { LlmImageResponse } from '../../../../native';
import { CopilotStorage } from '../../storage';

@Injectable()
export class ImageResultHost {
  constructor(private readonly storage: CopilotStorage) {}

  async persistRemoteLink(userId: string, workspaceId: string, link: string) {
    return await this.storage.handleRemoteLink(userId, workspaceId, link);
  }

  async persistNativeArtifact(
    userId: string,
    workspaceId: string,
    artifact: LlmImageResponse['images'][number] & { mimeType?: string },
    options?: { preferRealUrl?: boolean }
  ) {
    if (artifact.data_base64) {
      const buffer = Buffer.from(artifact.data_base64, 'base64');
      const filename = cryptoHash(buffer);
      const mediaType = artifact.media_type ?? artifact.mimeType;
      if (!mediaType) {
        return null;
      }
      const url = await this.storage.put(
        userId,
        workspaceId,
        filename,
        buffer,
        mediaType
      );
      // In dev, `put()` returns a `data:` URI for convenience. That's fine
      // for one-shot results, but callers whose result re-enters an LLM's
      // own context (tool calls in an agentic loop) must opt into a real,
      // short, servable URL instead — otherwise a multi-megabyte inline
      // image gets re-sent as "conversation history" on every subsequent
      // turn and blows the model's context window.
      return options?.preferRealUrl
        ? this.storage.blobUrl(userId, workspaceId, filename)
        : url;
    }
    if (artifact.url) {
      return await this.persistRemoteLink(userId, workspaceId, artifact.url);
    }
    return null;
  }
}

function cryptoHash(buffer: Buffer) {
  return createHash('sha256').update(buffer).digest('base64url');
}
