import { useI18n } from '@affine/admin/i18n';

import { TypeConfirmDialog } from '../../../components/shared/type-confirm-dialog';

export const DeleteAccountDialog = ({
  email,
  open,
  onClose,
  onDelete,
  onOpenChange,
}: {
  email: string;
  open: boolean;
  onClose: () => void;
  onDelete: () => void;
  onOpenChange: (open: boolean) => void;
}) => {
  const t = useI18n();
  return (
    <TypeConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      title={t['com.affine.admin.accounts.deleteDialog.title']()}
      description={
        <>
          <span className="font-bold">{email}</span>{' '}
          {t['com.affine.admin.accounts.deleteDialog.description']()}
        </>
      }
      targetText={email}
      inputPlaceholder={t['com.affine.admin.accounts.typeEmailToConfirm']()}
      confirmText={t['com.affine.admin.accounts.deleteDialog.confirm']()}
      confirmButtonVariant="destructive"
      onConfirm={onDelete}
      onClose={onClose}
    />
  );
};
