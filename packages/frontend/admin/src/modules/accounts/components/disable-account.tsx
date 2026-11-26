import { useI18n } from '@affine/admin/i18n';

import { TypeConfirmDialog } from '../../../components/shared/type-confirm-dialog';

export const DisableAccountDialog = ({
  email,
  open,
  onClose,
  onDisable,
  onOpenChange,
}: {
  email: string;
  open: boolean;
  onClose: () => void;
  onDisable: () => void;
  onOpenChange: (open: boolean) => void;
}) => {
  const t = useI18n();
  return (
    <TypeConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      title={t['com.affine.admin.accounts.disableDialog.title']()}
      description={
        <>
          {t['com.affine.admin.accounts.disableDialog.descriptionPrefix']()}{' '}
          <span className="font-bold">{email}</span>{' '}
          {t['com.affine.admin.accounts.disableDialog.descriptionSuffix']()}
        </>
      }
      targetText={email}
      inputPlaceholder={t['com.affine.admin.accounts.typeEmailToConfirm']()}
      confirmText={t['com.affine.admin.accounts.disableDialog.confirm']()}
      confirmButtonVariant="destructive"
      onConfirm={onDisable}
      onClose={onClose}
    />
  );
};
