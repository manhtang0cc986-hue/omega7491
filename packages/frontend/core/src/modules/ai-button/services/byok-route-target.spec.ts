import { describe, expect, test } from 'vitest';

import {
  encodeByokRouteTargetId,
  parseByokRouteTargetId,
  resolveAIModelRouteSelection,
} from './byok-route-target';

describe('byok-route-target', () => {
  test('encodes and parses BYOK route target ids', () => {
    const targetId = encodeByokRouteTargetId('profile-1', 'gpt-4o-mini');
    expect(parseByokRouteTargetId(targetId)).toEqual({
      profileId: 'profile-1',
      modelId: 'gpt-4o-mini',
    });
  });

  test('resolves managed route targets unchanged', () => {
    expect(resolveAIModelRouteSelection('terra')).toEqual({
      routeTargetId: 'terra',
    });
  });

  test('resolves BYOK route targets to profile and model ids', () => {
    expect(
      resolveAIModelRouteSelection(
        encodeByokRouteTargetId('profile-1', 'gpt-4o-mini')
      )
    ).toEqual({
      profileId: 'profile-1',
      modelId: 'gpt-4o-mini',
    });
  });
});
