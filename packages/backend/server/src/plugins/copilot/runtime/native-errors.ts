import {
  CopilotProviderSideError,
  CopilotQuotaExceeded,
  NetworkError,
} from '../../../base';

const LLM_TIMEOUT_ERROR_PREFIX = 'llm_timeout:';
const UPSTREAM_STATUS_PREFIX = /^upstream returned status (\d+): (.*)$/s;

function nativeErrorMessage(error: unknown) {
  if (error instanceof Error) {
    return error.message;
  }
  if (
    error &&
    typeof error === 'object' &&
    typeof (error as { message?: unknown }).message === 'string'
  ) {
    return (error as { message: string }).message;
  }
  return typeof error === 'string' ? error : undefined;
}

// Upstream providers (BYOK gateways, self-hosted relays, etc) report failures
// as `upstream returned status <code>: <body>`. `<body>` is usually JSON with
// a human-readable `error.message`; fall back to the raw body when it isn't.
function extractUpstreamMessage(body: string): string {
  try {
    const parsed = JSON.parse(body);
    const message = parsed?.error?.message ?? parsed?.message;
    if (typeof message === 'string' && message.trim()) {
      return message;
    }
  } catch {
    // not JSON, fall through to the raw body
  }
  return body.trim();
}

export function mapNativeSemanticError(error: unknown): unknown {
  const message = nativeErrorMessage(error);
  if (message === 'access_unavailable') {
    return new CopilotQuotaExceeded();
  }
  if (message?.startsWith(LLM_TIMEOUT_ERROR_PREFIX)) {
    return new NetworkError(
      message.slice(LLM_TIMEOUT_ERROR_PREFIX.length).trim() ||
        'LLM request timed out'
    );
  }
  const upstreamMatch = message?.match(UPSTREAM_STATUS_PREFIX);
  if (upstreamMatch) {
    return new CopilotProviderSideError({
      provider: 'unknown',
      kind: `upstream_status_${upstreamMatch[1]}`,
      message: extractUpstreamMessage(upstreamMatch[2]),
    });
  }
  return error;
}
