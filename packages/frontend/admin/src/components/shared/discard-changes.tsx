import { useI18n } from '@affine/admin/i18n';

import { ConfirmDialog } from './confirm-dialog';

export const DiscardChanges = ({
  open,
  onClose,
  onConfirm,
  onOpenChange,
  description,
}: {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  onOpenChange: (open: boolean) => void;
  description?: string;
}) => {
  const t = useI18n();
  return (
    <ConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      title={t['com.affine.admin.shared.discardChanges.title']()}
      description={
        description ?? t['com.affine.admin.shared.discardChanges.description']()
      }
      confirmText={t['com.affine.admin.shared.discardChanges.confirm']()}
      confirmButtonVariant="destructive"
      onConfirm={onConfirm}
      onClose={onClose}
    />
  );
};
