import { I18n } from '@affine/admin/i18n';
import { upperFirst } from 'lodash-es';
import type { ComponentType } from 'react';

import CONFIG_DESCRIPTORS from '../../config.json';
import type { ConfigInputProps } from './config-input-row';
import { AuthSigningKeys } from './operations/auth-signing-keys';
import { SendTestEmail } from './operations/send-test-email';
export type ConfigType = 'String' | 'Number' | 'Boolean' | 'JSON' | 'Enum';

type ConfigDescriptor = {
  desc: string;
  type: ConfigType;
  env?: string;
  link?: string;
};

export type AppConfig = Record<string, Record<string, any>>;

type AppConfigDescriptors = typeof CONFIG_DESCRIPTORS;
type AppConfigModule = keyof AppConfigDescriptors;
type ModuleConfigDescriptors<M extends AppConfigModule> =
  AppConfigDescriptors[M];
type ConfigGroup<T extends AppConfigModule> = {
  name: string;
  module: T;
  fields: Array<
    | keyof ModuleConfigDescriptors<T>
    | ({
        key: keyof ModuleConfigDescriptors<T>;
        sub?: string;
        desc?: string;
      } & Partial<ConfigInputProps>)
  >;
  operations?: ComponentType<{
    appConfig: AppConfig;
  }>[];
};
const IGNORED_MODULES: (keyof AppConfig)[] = [];

if (environment.isSelfHosted) {
  IGNORED_MODULES.push('payment', 'captcha', 'telemetry', 'metrics');
}

const ALL_CONFIGURABLE_MODULES = Object.keys(CONFIG_DESCRIPTORS).filter(
  key => !IGNORED_MODULES.includes(key as keyof AppConfig)
);

export const KNOWN_CONFIG_GROUPS = [
  {
    name: I18n['com.affine.admin.settings.group.server'](),
    module: 'server',
    fields: ['externalUrl', 'name', 'hosts'],
  } as ConfigGroup<'server'>,
  {
    name: I18n['com.affine.admin.settings.group.auth'](),
    module: 'auth',
    fields: [
      'allowSignup',
      'allowSignupForOauth',
      {
        key: 'newAccountActionDelay',
        type: 'Number',
        desc: I18n[
          'com.affine.admin.settings.config.newAccountActionDelay'
        ](),
      },
      // nested json object
      {
        key: 'passwordRequirements',
        sub: 'min',
        type: 'Number',
        desc: I18n['com.affine.admin.settings.config.passwordMinLength'](),
      },
      {
        key: 'passwordRequirements',
        sub: 'max',
        type: 'Number',
        desc: I18n['com.affine.admin.settings.config.passwordMaxLength'](),
      },
    ],
    operations: [AuthSigningKeys],
  } as ConfigGroup<'auth'>,
  {
    name: I18n['com.affine.admin.settings.group.notification'](),
    module: 'mailer',
    fields: [
      'SMTP.name',
      'SMTP.host',
      'SMTP.port',
      'SMTP.username',
      'SMTP.password',
      'SMTP.ignoreTLS',
      'SMTP.sender',
    ],
    operations: [SendTestEmail],
  } as ConfigGroup<'mailer'>,
  {
    name: I18n['com.affine.admin.settings.group.storage'](),
    module: 'storages',
    fields: [
      {
        key: 'blob.storage',
        desc: I18n['com.affine.admin.settings.config.blobStorageProvider'](),
        sub: 'provider',
        type: 'Enum',
        options: ['fs', 'aws-s3', 'cloudflare-r2'],
      },
      {
        key: 'blob.storage',
        sub: 'bucket',
        type: 'String',
        desc: I18n['com.affine.admin.settings.config.blobStorageBucket'](),
      },
      {
        key: 'blob.storage',
        sub: 'config',
        type: 'JSON',
        desc: I18n['com.affine.admin.settings.config.s3CompatibleConfig'](),
      },
      {
        key: 'avatar.storage',
        desc: I18n[
          'com.affine.admin.settings.config.avatarStorageProvider'
        ](),
        sub: 'provider',
        type: 'Enum',
        options: ['fs', 'aws-s3', 'cloudflare-r2'],
      },
      {
        key: 'avatar.storage',
        sub: 'bucket',
        type: 'String',
        desc: I18n['com.affine.admin.settings.config.avatarStorageBucket'](),
      },
      {
        key: 'avatar.storage',
        sub: 'config',
        type: 'JSON',
        desc: I18n['com.affine.admin.settings.config.s3CompatibleConfig'](),
      },
      {
        key: 'avatar.publicPath',
        type: 'String',
        desc: I18n['com.affine.admin.settings.config.avatarPublicPath'](),
      },
    ],
  } as ConfigGroup<'storages'>,
  {
    name: I18n['com.affine.admin.settings.group.oauth'](),
    module: 'oauth',
    fields: ['providers.google', 'providers.github', 'providers.oidc'],
  } as ConfigGroup<'oauth'>,
  {
    name: I18n['com.affine.admin.settings.group.aiByok'](),
    module: 'copilot',
    fields: [
      {
        key: 'enabled',
        desc: I18n['com.affine.admin.settings.config.copilotEnabled'](),
      },
      'byok.enabled',
      'byok.allowedProviders',
      'byok.allowCustomEndpoint',
      {
        key: 'byok.allowPrivateEndpoint',
        desc: I18n[
          'com.affine.admin.settings.config.byokAllowPrivateEndpoint'
        ](),
      },
    ],
  } as ConfigGroup<'copilot'>,
  {
    name: I18n['com.affine.admin.settings.group.indexer'](),
    module: 'indexer',
    fields: [
      {
        key: 'provider.type',
        type: 'Enum',
        options: ['embedded', 'manticoresearch', 'elasticsearch'],
        desc: I18n['com.affine.admin.settings.config.indexerProviderType'](),
      },
      'provider.endpoint',
      'provider.apiKey',
      'provider.username',
      'provider.password',
      'autoIndex.batchSize',
    ],
  } as ConfigGroup<'indexer'>,
];

export const UNKNOWN_CONFIG_GROUPS = ALL_CONFIGURABLE_MODULES.filter(
  module => !KNOWN_CONFIG_GROUPS.some(group => group.module === module)
).map(module => ({
  name: upperFirst(module),
  module,
  // @ts-expect-error allow
  fields: Object.keys(CONFIG_DESCRIPTORS[module]),
  operations: undefined,
}));

export const ALL_SETTING_GROUPS = [
  ...KNOWN_CONFIG_GROUPS,
  ...UNKNOWN_CONFIG_GROUPS,
];

export const ALL_CONFIG_DESCRIPTORS = CONFIG_DESCRIPTORS as Record<
  string,
  Record<string, ConfigDescriptor>
>;
