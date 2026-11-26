import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from '@affine/admin/components/ui/avatar';
import { Input } from '@affine/admin/components/ui/input';
import { Label } from '@affine/admin/components/ui/label';
import { Separator } from '@affine/admin/components/ui/separator';
import { Switch } from '@affine/admin/components/ui/switch';
import { useI18n } from '@affine/admin/i18n';
import {
  adminUpdateWorkspaceMutation,
  adminWorkspaceQuery,
  adminWorkspacesQuery,
} from '@affine/graphql';
import { AccountIcon } from '@blocksuite/icons/rc';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';

import { useMutateQueryResource, useMutation } from '../../../use-mutation';
import { useQuery } from '../../../use-query';
import { RightPanelHeader } from '../../header';
import { useRightPanel } from '../../panel/context';
import type { WorkspaceDetail } from '../schema';
import { formatBytes } from '../utils';

export function WorkspacePanel({
  workspaceId,
  onClose,
}: {
  workspaceId: string;
  onClose: () => void;
}) {
  const t = useI18n();
  const { data } = useQuery({
    query: adminWorkspaceQuery,
    variables: {
      id: workspaceId,
      memberSkip: 0,
      memberTake: 20,
    },
  });
  const workspace = data.adminWorkspace;

  if (!workspace) {
    return (
      <div className="flex flex-col h-full">
        <RightPanelHeader
          title={t['com.affine.admin.workspaces.panel.title']()}
          handleClose={onClose}
          handleConfirm={onClose}
          canSave={false}
        />
        <div className="p-6 text-sm text-muted-foreground">
          {t['com.affine.admin.workspaces.notFound']()}
        </div>
      </div>
    );
  }

  return <WorkspacePanelContent workspace={workspace} onClose={onClose} />;
}

function WorkspacePanelContent({
  workspace,
  onClose,
}: {
  workspace: WorkspaceDetail;
  onClose: () => void;
}) {
  const t = useI18n();
  const { setHasDirtyChanges } = useRightPanel();
  const revalidate = useMutateQueryResource();
  const { trigger: updateWorkspace, isMutating } = useMutation({
    mutation: adminUpdateWorkspaceMutation,
  });

  const normalizedWorkspace = useMemo(
    () => ({
      flags: {
        public: workspace.public,
        enableAi: workspace.enableAi,
        enableSharing: workspace.enableSharing,
        enableUrlPreview: workspace.enableUrlPreview,
        enableDocEmbedding: workspace.enableDocEmbedding,
        name: workspace.name ?? '',
      },
    }),
    [workspace]
  );

  const [flags, setFlags] = useState(normalizedWorkspace.flags);
  const [baseline, setBaseline] = useState(normalizedWorkspace);

  useEffect(() => {
    setFlags(normalizedWorkspace.flags);
    setBaseline(normalizedWorkspace);
  }, [normalizedWorkspace]);

  const hasChanges = useMemo(() => {
    return (
      flags.public !== baseline.flags.public ||
      flags.enableAi !== baseline.flags.enableAi ||
      flags.enableSharing !== baseline.flags.enableSharing ||
      flags.enableUrlPreview !== baseline.flags.enableUrlPreview ||
      flags.enableDocEmbedding !== baseline.flags.enableDocEmbedding ||
      flags.name !== baseline.flags.name
    );
  }, [baseline, flags]);

  useEffect(() => {
    setHasDirtyChanges(hasChanges);
  }, [hasChanges, setHasDirtyChanges]);

  const handleSave = useCallback(() => {
    const update = async () => {
      try {
        await updateWorkspace({
          input: {
            id: workspace.id,
            public: flags.public,
            enableAi: flags.enableAi,
            enableSharing: flags.enableSharing,
            enableUrlPreview: flags.enableUrlPreview,
            enableDocEmbedding: flags.enableDocEmbedding,
            name: flags.name || null,
          },
        });
        await Promise.all([
          revalidate(adminWorkspacesQuery),
          revalidate(adminWorkspaceQuery, vars => vars?.id === workspace.id),
        ]);
        toast.success(
          t['com.affine.admin.workspaces.toast.updateSuccess']()
        );
        setBaseline({
          flags: { ...flags },
        });
        setHasDirtyChanges(false);
        onClose();
      } catch (e) {
        toast.error(
          t['com.affine.admin.workspaces.toast.updateFailed']({
            message: (e as Error).message,
          })
        );
      }
    };
    update().catch(() => {});
  }, [
    flags,
    onClose,
    revalidate,
    setBaseline,
    setHasDirtyChanges,
    t,
    updateWorkspace,
    workspace.id,
  ]);

  const memberList = workspace.members ?? [];

  return (
    <div className="flex h-full flex-col bg-background">
      <RightPanelHeader
        title={t['com.affine.admin.workspaces.panel.updateTitle']()}
        handleClose={onClose}
        handleConfirm={handleSave}
        canSave={hasChanges && !isMutating}
      />
      <div className="flex flex-col gap-4 overflow-y-auto p-4">
        <div className="space-y-2 rounded-xl border border-border/60 bg-card p-3 shadow-sm">
          <div className="text-xs text-muted-foreground">
            {t['com.affine.admin.workspaces.panel.workspaceId']()}
          </div>
          <div className="text-sm font-mono break-all">{workspace.id}</div>
          <div className="flex flex-col gap-1">
            <Label className="text-xs text-muted-foreground">
              {t['com.affine.admin.workspaces.panel.name']()}
            </Label>
            <Input
              value={flags.name}
              onChange={e =>
                setFlags(prev => ({ ...prev, name: e.target.value }))
              }
              placeholder={t['com.affine.admin.workspaces.panel.namePlaceholder']()}
            />
          </div>
        </div>

        <div className="rounded-xl border border-border/60 bg-card shadow-sm">
          <FlagItem
            label={t['com.affine.admin.workspaces.flags.public']()}
            description={t[
              'com.affine.admin.workspaces.flags.publicDescription'
            ]()}
            checked={flags.public}
            onCheckedChange={value =>
              setFlags(prev => ({ ...prev, public: value }))
            }
          />
          <Separator />
          <FlagItem
            label={t['com.affine.admin.workspaces.flags.enableAi']()}
            description={t[
              'com.affine.admin.workspaces.flags.enableAiDescription'
            ]()}
            checked={flags.enableAi}
            onCheckedChange={value =>
              setFlags(prev => ({ ...prev, enableAi: value }))
            }
          />
          <Separator />
          <FlagItem
            label={t['com.affine.admin.workspaces.flags.enableUrlPreview']()}
            description={t[
              'com.affine.admin.workspaces.flags.enableUrlPreviewDescription'
            ]()}
            checked={flags.enableUrlPreview}
            onCheckedChange={value =>
              setFlags(prev => ({ ...prev, enableUrlPreview: value }))
            }
          />
          <Separator />
          <FlagItem
            label={t['com.affine.admin.workspaces.flags.allowSharing']()}
            description={t[
              'com.affine.admin.workspaces.flags.allowSharingDescription'
            ]()}
            checked={flags.enableSharing}
            onCheckedChange={value =>
              setFlags(prev => ({ ...prev, enableSharing: value }))
            }
          />
          <Separator />
          <FlagItem
            label={t['com.affine.admin.workspaces.flags.enableDocEmbedding']()}
            description={t[
              'com.affine.admin.workspaces.flags.enableDocEmbeddingDescription'
            ]()}
            checked={flags.enableDocEmbedding}
            onCheckedChange={value =>
              setFlags(prev => ({ ...prev, enableDocEmbedding: value }))
            }
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <MetricCard
            label={t['com.affine.admin.workspaces.metrics.snapshotSize']()}
            value={formatBytes(workspace.snapshotSize)}
          />
          <MetricCard
            label={t['com.affine.admin.workspaces.metrics.snapshotCount']()}
            value={`${workspace.snapshotCount}`}
          />
          <MetricCard
            label={t['com.affine.admin.workspaces.metrics.blobSize']()}
            value={formatBytes(workspace.blobSize)}
          />
          <MetricCard
            label={t['com.affine.admin.workspaces.metrics.blobCount']()}
            value={`${workspace.blobCount}`}
          />
          <MetricCard
            label={t['com.affine.admin.workspaces.metrics.activeMembers']()}
            value={`${workspace.memberCount}`}
          />
          <MetricCard
            label={t['com.affine.admin.workspaces.metrics.sharedPages']()}
            value={`${workspace.publicPageCount}`}
          />
        </div>

        <div className="rounded-xl border border-border/60 bg-card shadow-sm">
          <div className="px-3 py-2 text-sm font-medium">
            {t['com.affine.admin.workspaces.panel.membersAndInvitations']()}
          </div>
          <Separator />
          <div className="flex flex-col divide-y">
            {memberList.length === 0 ? (
              <div className="px-3 py-3 text-xs text-muted-foreground">
                {t['com.affine.admin.workspaces.panel.noMembers']()}
              </div>
            ) : (
              memberList.map(member => (
                <div
                  key={member.id}
                  className="flex items-center gap-3 px-3 py-2"
                >
                  <Avatar className="w-9 h-9">
                    <AvatarImage src={member.avatarUrl ?? undefined} />
                    <AvatarFallback>
                      <AccountIcon fontSize={16} />
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex flex-col overflow-hidden">
                    <div className="text-sm font-medium truncate">
                      {member.name || member.email}
                    </div>
                    <div className="truncate text-xs text-muted-foreground">
                      {member.email}
                    </div>
                  </div>
                  <div className="ml-auto flex flex-col items-end gap-1 text-xs">
                    <div className="rounded border px-2 py-1">
                      {member.role}
                    </div>
                    {member.status !== 'Accepted' ? (
                      <div className="text-muted-foreground">
                        {member.status}
                      </div>
                    ) : null}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function FlagItem({
  label,
  description,
  checked,
  onCheckedChange,
}: {
  label: string;
  description: string;
  checked: boolean;
  onCheckedChange: (value: boolean) => void;
}) {
  return (
    <div className="flex items-start justify-between gap-2 p-3">
      <div className="flex flex-col">
        <div className="text-sm font-medium">{label}</div>
        <div className="text-xs text-muted-foreground">{description}</div>
      </div>
      <Switch checked={checked} onCheckedChange={onCheckedChange} />
    </div>
  );
}

function MetricCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-1 rounded-xl border border-border/60 bg-card p-3 shadow-sm">
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className="text-sm font-semibold">{value}</div>
    </div>
  );
}
