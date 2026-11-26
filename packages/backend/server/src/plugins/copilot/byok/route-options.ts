import type { ByokProfileOutput } from '../../../native';
import { llmGetByokCatalog } from '../../../native';

export const BYOK_ROUTE_TARGET_PREFIX = 'byok::';

export function encodeByokRouteTargetId(profileId: string, modelId: string) {
  return `${BYOK_ROUTE_TARGET_PREFIX}${profileId}::${modelId}`;
}

export function parseByokRouteTargetId(
  id: string
): { profileId: string; modelId: string } | null {
  if (!id.startsWith(BYOK_ROUTE_TARGET_PREFIX)) {
    return null;
  }
  const rest = id.slice(BYOK_ROUTE_TARGET_PREFIX.length);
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

function modelSupportsChat(model: {
  enabled: boolean;
  capabilities: Array<{ input: string[]; output: string[] }>;
}) {
  if (!model.enabled) {
    return false;
  }
  if (!model.capabilities || model.capabilities.length === 0) {
    return true;
  }
  return model.capabilities.some(
    capability =>
      capability.input.includes('text') && capability.output.includes('text')
  );
}

function catalogDisplayName(provider: string, modelId: string) {
  const catalog = llmGetByokCatalog();
  const providerEntry = catalog.providers.find(
    entry => entry.provider === provider
  );
  return (
    providerEntry?.models.find(model => model.modelId === modelId)
      ?.displayName ?? modelId
  );
}

export function buildByokRouteChoices(profiles: ByokProfileOutput[]) {
  const choices: Array<{
    id: string;
    displayName: string;
    minimumTier: string;
    available: boolean;
  }> = [];

  const sortedProfiles = [...profiles]
    .filter(profile => profile.enabled)
    .sort((left, right) => left.sortOrder - right.sortOrder);

  for (const profile of sortedProfiles) {
    for (const model of profile.definition.models) {
      if (!modelSupportsChat(model)) {
        continue;
      }
      const modelName = catalogDisplayName(profile.provider, model.modelId);
      choices.push({
        id: encodeByokRouteTargetId(profile.profileId, model.modelId),
        displayName: `${profile.name} · ${modelName}`,
        minimumTier: 'Standard',
        available: true,
      });
    }
  }

  return choices;
}
