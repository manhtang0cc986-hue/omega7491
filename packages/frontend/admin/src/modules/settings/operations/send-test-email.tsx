import { Button } from '@affine/admin/components/ui/button';
import { useI18n } from '@affine/admin/i18n';
import { useMutation } from '@affine/admin/use-mutation';
import { notify } from '@affine/component';
import type { UserFriendlyError } from '@affine/error';
import { sendTestEmailMutation } from '@affine/graphql';
import { useCallback } from 'react';

import type { AppConfig } from '../config';

export function SendTestEmail({ appConfig }: { appConfig: AppConfig }) {
  const t = useI18n();
  const { trigger } = useMutation({
    mutation: sendTestEmailMutation,
  });

  const onClick = useCallback(() => {
    trigger(appConfig.mailer.SMTP)
      .then(() => {
        notify.success({
          title: t['com.affine.admin.settings.sendTestEmail.success.title'](),
          message: t[
            'com.affine.admin.settings.sendTestEmail.success.message'
          ](),
        });
      })
      .catch((err: UserFriendlyError) => {
        notify.error({
          title: t['com.affine.admin.settings.sendTestEmail.failed'](),
          message: err.message,
        });
      });
  }, [appConfig, trigger, t]);

  return (
    <Button onClick={onClick}>
      {t['com.affine.admin.settings.sendTestEmail.button']()}
    </Button>
  );
}
