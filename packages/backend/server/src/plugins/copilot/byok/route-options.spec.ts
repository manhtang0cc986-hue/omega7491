import test from 'ava';

import { buildByokRouteChoices } from './route-options';

test('buildByokRouteChoices exposes enabled chat models in profile order', t => {
  const choices = buildByokRouteChoices([
    {
      profileId: 'profile-b',
      workspaceId: 'workspace-1',
      provider: 'openai',
      name: 'Backup Key',
      enabled: true,
      sortOrder: 1,
      revision: 1,
      definition: {
        endpoint: { kind: 'provider_default' },
        models: [
          {
            modelId: 'gpt-4o-mini',
            enabled: true,
            capabilities: [
              {
                input: ['text'],
                output: ['text'],
                features: [],
                attachmentKinds: [],
                attachmentSources: [],
              },
            ],
          },
        ],
      },
    },
    {
      profileId: 'profile-a',
      workspaceId: 'workspace-1',
      provider: 'anthropic',
      name: 'Primary Key',
      enabled: true,
      sortOrder: 0,
      revision: 1,
      definition: {
        endpoint: { kind: 'provider_default' },
        models: [
          {
            modelId: 'claude-3-5-sonnet',
            enabled: true,
            capabilities: [
              {
                input: ['text'],
                output: ['text'],
                features: [],
                attachmentKinds: [],
                attachmentSources: [],
              },
            ],
          },
        ],
      },
    },
  ]);

  t.is(choices.length, 2);
  t.is(choices[0]?.id, 'byok::profile-a::claude-3-5-sonnet');
  t.is(choices[1]?.id, 'byok::profile-b::gpt-4o-mini');
  t.true(choices.every(choice => choice.available));
});
