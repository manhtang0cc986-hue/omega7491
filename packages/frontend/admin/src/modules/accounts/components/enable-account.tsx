import { useI18n } from '@affine/admin/i18n';

import { ConfirmDialog } from '../../../components/shared/confirm-dialog';

export const EnableAccountDialog = ({
  open,
  email,
  onClose,
  onConfirm,
  onOpenChange,
}: {
  open: boolean;
  email: string;
  onClose: () => void;
  onConfirm: () => void;
  onOpenChange: (open: boolean) => void;
}) => {
  const t = useI18n();
  return (
    <ConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      title={t['com.affine.admin.accounts.enableDialog.title']()}
      description={
        <>
          {t['com.affine.admin.accounts.enableDialog.descriptionPrefix']()}{' '}
          <span className="font-bold">{email}</span>{' '}
          {t['com.affine.admin.accounts.enableDialog.descriptionSuffix']()}
        </>
      }
      confirmText={t['com.affine.admin.accounts.enableDialog.confirm']()}
      confirmButtonVariant="default"
      onConfirm={onConfirm}
      onClose={onClose}
    />
  );
};
