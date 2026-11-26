import { z } from 'zod';

import {
  type LlmToolCallbackRequest,
  type LlmToolCallbackResponse,
} from '../../../../native';
import type {
  CopilotTool,
  CopilotToolExecuteOptions,
  CopilotToolSet,
} from '../../tools';

// Some upstream providers (BYOK relay proxies in particular) occasionally
// drop the function name on the first streaming delta chunk of a tool call
// while still sending correct arguments, surfacing here as an empty
// `request.name`. If exactly one registered tool's schema matches the given
// arguments, recover by using that tool instead of failing the call outright
// — this is unambiguous as long as no two tools share an argument shape.
function findToolByArgsShape(
  tools: CopilotToolSet,
  args: Record<string, unknown>
): [string, CopilotTool] | undefined {
  const matches = Object.entries(tools).filter(
    ([, tool]) =>
      tool.inputSchema instanceof z.ZodType &&
      tool.inputSchema.safeParse(args).success
  );
  return matches.length === 1
    ? (matches[0] as [string, CopilotTool])
    : undefined;
}

export async function executeToolCall(
  tools: CopilotToolSet,
  request: LlmToolCallbackRequest,
  options: CopilotToolExecuteOptions
): Promise<LlmToolCallbackResponse> {
  if (request.argumentParseError) {
    return {
      callId: request.callId,
      name: request.name,
      args: request.args,
      rawArgumentsText: request.rawArgumentsText,
      argumentParseError: request.argumentParseError,
      isError: true,
      output: {
        message: 'Invalid tool arguments JSON',
        ...(request.rawArgumentsText
          ? { rawArguments: request.rawArgumentsText }
          : {}),
        ...(request.argumentParseError
          ? { error: request.argumentParseError }
          : {}),
      },
    };
  }

  let name = request.name;
  let tool = tools[name] as CopilotTool | undefined;
  if (!tool?.execute && !name && request.args) {
    const recovered = findToolByArgsShape(tools, request.args);
    if (recovered) {
      [name, tool] = recovered;
    }
  }

  if (!tool?.execute) {
    return {
      callId: request.callId,
      name: request.name,
      args: request.args,
      rawArgumentsText: request.rawArgumentsText,
      argumentParseError: request.argumentParseError,
      isError: true,
      output: { message: `Tool not found: ${request.name}` },
    };
  }

  try {
    const args =
      tool.inputSchema instanceof z.ZodType
        ? tool.inputSchema.parse(request.args)
        : request.args;
    const output = await tool.execute(args, options);
    return {
      callId: request.callId,
      name,
      args: request.args,
      rawArgumentsText: request.rawArgumentsText,
      argumentParseError: request.argumentParseError,
      output: (output ?? null) as LlmToolCallbackResponse['output'],
    };
  } catch (error) {
    return {
      callId: request.callId,
      name,
      args: request.args,
      rawArgumentsText: request.rawArgumentsText,
      argumentParseError: request.argumentParseError,
      output: {
        message: error instanceof Error ? error.message : String(error),
      },
      isError: true,
    };
  }
}

export type { LlmToolCallbackRequest } from '../../../../native';
export type { CopilotToolExecuteOptions, CopilotToolSet } from '../../tools';
