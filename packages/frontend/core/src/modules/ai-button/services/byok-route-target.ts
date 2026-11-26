export const BYOK_ROUTE_TARGET_PREFIX = 'byok::';

export function encodeByokRouteTargetId(profileId: string, modelId: string) {
  return `${BYOK_ROUTE_TARGET_PREFIX}${profileId}::${modelId}`;
}

export function parseByokRouteTargetId(
  targetId: string
): { profileId: string; modelId: string } | null {
  if (!targetId.startsWith(BYOK_ROUTE_TARGET_PREFIX)) {
    return null;
  }
  const rest = targetId.slice(BYOK_ROUTE_TARGET_PREFIX.length);
  const separator = rest.indexOf('::');
  if (separator <= 0) {
    return null;
  }
  const profileId = rest.slice(0, separator);
  const modelId = rest.slice(separator + 2);
  if (!profileId || !modelId) {
    return null;
  }
  return { profileId, modelId };
}

export type AIModelRouteSelection = {
  routeTargetId?: string;
  profileId?: string;
  modelId?: string;
};

export function resolveAIModelRouteSelection(
  modelId?: string
): AIModelRouteSelection {
  if (!modelId) {
    return {};
  }
  const byok = parseByokRouteTargetId(modelId);
  if (byok) {
    return byok;
  }
  return { routeTargetId: modelId };
}
