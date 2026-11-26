import { type ByokProfileOutput } from '../../../native';

export type ByokSelectionTarget = {
  profileId?: string;
  modelId?: string;
};

/**
 * Some chat models declare `image` as one of several outputs (they can emit
 * inline images inside a multimodal reply) without actually supporting a
 * dedicated image-generation call. Prefer a model whose only declared output
 * is `image`; only fall back to the looser "declares image somewhere" match
 * if no such model exists across any enabled profile.
 */
function findImageModel(
  models: ByokProfileOutput['definition']['models'],
  strict: boolean
) {
  return models.find(
    m =>
      m.enabled &&
      m.capabilities.some(cap =>
        strict
          ? cap.output.length === 1 && cap.output[0] === 'image'
          : cap.output.includes('image')
      )
  );
}

export function selectByokTarget(
  byokProfiles: ByokProfileOutput[] | undefined,
  requiredOutput?: 'image'
): ByokSelectionTarget {
  for (const strict of requiredOutput ? [true, false] : [false]) {
    for (const profile of byokProfiles ?? []) {
      if (!profile.enabled) continue;
      const model = requiredOutput
        ? findImageModel(profile.definition.models, strict)
        : profile.definition.models[0];
      if (model) {
        return { profileId: profile.profileId, modelId: model.modelId };
      }
    }
  }
  return {};
}
