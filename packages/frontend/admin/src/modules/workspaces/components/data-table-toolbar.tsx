import { Button } from '@affine/admin/components/ui/button';
import { Input } from '@affine/admin/components/ui/input';
import { useI18n } from '@affine/admin/i18n';
import { AdminWorkspaceSort } from '@affine/graphql';
import type { Table } from '@tanstack/react-table';
import {
  type ChangeEvent,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';

import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '../../../components/ui/popover';
import { useDebouncedValue } from '../../../hooks/use-debounced-value';
import type { WorkspaceFlagFilter } from '../schema';

interface DataTableToolbarProps<TData> {
  table?: Table<TData>;
  keyword: string;
  onKeywordChange: (keyword: string) => void;
  flags: WorkspaceFlagFilter;
  onFlagsChange: (flags: WorkspaceFlagFilter) => void;
  sort: AdminWorkspaceSort | undefined;
  onSortChange: (sort: AdminWorkspaceSort | undefined) => void;
  disabled?: boolean;
}

export function DataTableToolbar<TData>({
  keyword,
  onKeywordChange,
  flags,
  onFlagsChange,
  sort,
  onSortChange,
  disabled = false,
}: DataTableToolbarProps<TData>) {
  const t = useI18n();
  const [value, setValue] = useState(keyword);
  const debouncedValue = useDebouncedValue(value, 400);

  const sortOptions: { value: AdminWorkspaceSort; label: string }[] = useMemo(
    () => [
      {
        value: AdminWorkspaceSort.CreatedAt,
        label: t['com.affine.admin.workspaces.sort.createdTime'](),
      },
      {
        value: AdminWorkspaceSort.BlobCount,
        label: t['com.affine.admin.workspaces.sort.blobCount'](),
      },
      {
        value: AdminWorkspaceSort.BlobSize,
        label: t['com.affine.admin.workspaces.sort.blobSize'](),
      },
      {
        value: AdminWorkspaceSort.SnapshotCount,
        label: t['com.affine.admin.workspaces.sort.snapshotCount'](),
      },
      {
        value: AdminWorkspaceSort.SnapshotSize,
        label: t['com.affine.admin.workspaces.sort.snapshotSize'](),
      },
      {
        value: AdminWorkspaceSort.MemberCount,
        label: t['com.affine.admin.workspaces.sort.memberCount'](),
      },
      {
        value: AdminWorkspaceSort.PublicPageCount,
        label: t['com.affine.admin.workspaces.sort.publicPages'](),
      },
    ],
    [t]
  );

  useEffect(() => {
    setValue(keyword);
  }, [keyword]);

  useEffect(() => {
    onKeywordChange(debouncedValue.trim());
  }, [debouncedValue, onKeywordChange]);

  const onValueChange = useCallback((e: ChangeEvent<HTMLInputElement>) => {
    setValue(e.currentTarget.value);
  }, []);

  const handleSortChange = useCallback(
    (value: AdminWorkspaceSort) => {
      onSortChange(value);
    },
    [onSortChange]
  );

  const selectedSortLabel = useMemo(
    () =>
      sortOptions.find(option => option.value === sort)?.label ??
      t['com.affine.admin.workspaces.sort.createdTime'](),
    [sort, sortOptions, t]
  );

  const flagOptions: { key: keyof WorkspaceFlagFilter; label: string }[] =
    useMemo(
      () => [
        { key: 'public', label: t['com.affine.admin.workspaces.flags.public']() },
        {
          key: 'enableSharing',
          label: t['com.affine.admin.workspaces.flags.enableSharing'](),
        },
        {
          key: 'enableAi',
          label: t['com.affine.admin.workspaces.flags.enableAi'](),
        },
        {
          key: 'enableUrlPreview',
          label: t['com.affine.admin.workspaces.flags.enableUrlPreview'](),
        },
        {
          key: 'enableDocEmbedding',
          label: t['com.affine.admin.workspaces.flags.enableDocEmbedding'](),
        },
      ],
      [t]
    );

  const flagLabel = useCallback(
    (value: boolean | undefined) => {
      if (value === true) return t['com.affine.admin.workspaces.flags.on']();
      if (value === false) return t['com.affine.admin.workspaces.flags.off']();
      return t['com.affine.admin.workspaces.flags.any']();
    },
    [t]
  );

  const handleFlagToggle = useCallback(
    (key: keyof WorkspaceFlagFilter) => {
      const current = flags[key];
      const next =
        current === undefined ? true : current === true ? false : undefined;
      onFlagsChange({ ...flags, [key]: next });
    },
    [flags, onFlagsChange]
  );

  const hasFlagFilter = useMemo(
    () => Object.values(flags).some(v => v !== undefined),
    [flags]
  );

  return (
    <div className="flex items-center justify-end gap-y-2 gap-x-4 flex-wrap">
      <div className="flex items-center gap-y-2 flex-wrap justify-end gap-2">
        <Popover open={disabled ? false : undefined}>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              size="sm"
              className="h-8 px-2 lg:px-3"
              disabled={disabled}
            >
              {t['com.affine.admin.workspaces.sort.label']({
                label: selectedSortLabel,
              })}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-[220px] p-2">
            <div className="flex flex-col gap-1">
              {sortOptions.map(option => (
                <Button
                  key={option.value}
                  variant="ghost"
                  className="justify-start"
                  size="sm"
                  disabled={disabled}
                  onClick={() => handleSortChange(option.value)}
                >
                  {option.label}
                </Button>
              ))}
            </div>
          </PopoverContent>
        </Popover>
        <Popover open={disabled ? false : undefined}>
          <PopoverTrigger asChild>
            <Button
              variant={hasFlagFilter ? 'secondary' : 'outline'}
              size="sm"
              className="h-8 px-2 lg:px-3"
              disabled={disabled}
            >
              {t['com.affine.admin.workspaces.flags.title']()}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-[260px] p-2">
            <div className="flex flex-col gap-1">
              {flagOptions.map(option => (
                <Button
                  key={option.key}
                  variant="ghost"
                  className="justify-between"
                  size="sm"
                  disabled={disabled}
                  onClick={() => handleFlagToggle(option.key)}
                >
                  <span>{option.label}</span>
                  <span className="text-xs text-muted-foreground">
                    {flagLabel(flags[option.key])}
                  </span>
                </Button>
              ))}
            </div>
          </PopoverContent>
        </Popover>
        <div className="flex">
          <Input
            placeholder={t[
              'com.affine.admin.workspaces.search.placeholder'
            ]()}
            value={value}
            onChange={onValueChange}
            className="h-8 w-[150px] lg:w-[250px]"
            disabled={disabled}
          />
        </div>
      </div>
    </div>
  );
}
