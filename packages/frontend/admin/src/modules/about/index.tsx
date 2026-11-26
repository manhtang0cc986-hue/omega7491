import { ScrollArea } from '@affine/admin/components/ui/scroll-area';
import { useI18n } from '@affine/admin/i18n';

import { Header } from '../header';
import { AboutAFFiNE } from './about';

export function ConfigPage() {
  const t = useI18n();
  return (
    <div className="h-dvh flex-1 space-y-1 flex-col flex">
      <Header title={t['com.affine.admin.about.headerTitle']()} />
      <ScrollArea>
        <AboutAFFiNE />
      </ScrollArea>
    </div>
  );
}

export { ConfigPage as Component };
