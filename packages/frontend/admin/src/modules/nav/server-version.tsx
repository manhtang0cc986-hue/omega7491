import { useI18n } from '@affine/admin/i18n';
import { useCallback } from 'react';

import { Button } from '../../components/ui/button';
import { useServerConfig } from '../common';

export const ServerVersion = () => {
  const t = useI18n();
  const serverConfig = useServerConfig();
  const availableUpgrade = serverConfig?.availableUpgrade;
  const version = serverConfig?.version;

  const handleClick = useCallback(() => {
    if (availableUpgrade) {
      window.open(availableUpgrade.url, '_blank');
    }
  }, [availableUpgrade]);

  if (availableUpgrade) {
    return (
      <Button
        variant="outline"
        className="flex w-full items-center justify-center gap-1 overflow-hidden px-2 py-1.5 text-xs font-medium"
        onClick={handleClick}
        title={t['com.affine.admin.nav.newVersionAvailable']({
          version: availableUpgrade.version,
        })}
      >
        <span className="overflow-hidden text-ellipsis space-x-1">
          <span>{t['com.affine.admin.nav.newVersion']()}</span>
          <span>{availableUpgrade.version}</span>
          <span>{t['com.affine.admin.nav.available']()}</span>
        </span>
      </Button>
    );
  }
  return (
    <div className="inline-flex flex-nowrap items-center justify-between gap-1 border-t border-border px-2 pt-2 text-xs text-muted-foreground">
      <span>{t['com.affine.admin.nav.serverVersion']()}</span>
      <span
        className="overflow-hidden text-ellipsis whitespace-nowrap"
        title={version}
      >
        {`v${version}`}
      </span>
    </div>
  );
};
