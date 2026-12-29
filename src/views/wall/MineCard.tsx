import { type FC, type FormEvent, useState } from 'react';

import { Button, DropdownMenu, Input } from '@components/ui';
import { Conditional } from '@components/utils';

import type { MyPalette } from '@app-types';

import { useAppTranslation } from '@hooks/shared';

import type { CopyState } from '@views/paint';
import { PALETTE_NAME_MAX } from '@constants';
import { useChangeMutation, useRemoveMutation } from '@hooks/mutations';

import { PaletteCard } from './PaletteCard';

import { Ellipsis, Eye, EyeOff, PencilLine, Trash2 } from 'lucide-react';

const ITEM = 'h-10 gap-3 px-3 text-md [&_svg]:size-4.5';

/** One of the person's own palettes, with what only its owner can do. */
export const MineCard: FC<{ palette: MyPalette; copy: CopyState; onFail: () => void }> = ({ palette, copy, onFail }) => {
  const { t } = useAppTranslation('paintbox');
  const { mutate: change, isPending } = useChangeMutation();
  const { mutate: remove } = useRemoveMutation();
  const [name, setName] = useState<string | null>(null);
  const { id, isPublic, likes } = palette;

  const handleRename = (event: FormEvent) => {
    event.preventDefault();
    if (name?.trim()) change({ id, name: name.trim() }, { onSuccess: () => setName(null), onError: onFail });
  };

  return (
    <Conditional>
      <Conditional.If condition={name !== null}>
        <form onSubmit={handleRename} className="card flex flex-col justify-center gap-3">
          <Input
            autoFocus
            dir="auto"
            aria-label={t('save.name')}
            value={name ?? ''}
            maxLength={PALETTE_NAME_MAX}
            required
            onChange={({ target }) => setName(target.value)}
            className="h-11"
          />
          <div className="flex gap-2">
            <Button type="submit" tone="accent" loading={isPending}>
              {t('mine.rename')}
            </Button>
            <Button onClick={() => setName(null)}>{t('mine.cancel')}</Button>
          </div>
        </form>
      </Conditional.If>
      <Conditional.Else>
        <PaletteCard palette={palette} copy={copy} about={isPublic ? t('mine.shown', { count: likes }) : t('mine.hidden')}>
          <DropdownMenu modal={false}>
            <DropdownMenu.Trigger aria-label={t('mine.more', { name: palette.name })} className="pill round">
              <Ellipsis aria-hidden className="size-5" />
            </DropdownMenu.Trigger>
            <DropdownMenu.Content align="end" className="bg-surface w-56 p-2">
              <DropdownMenu.Item onSelect={() => setName(palette.name)} className={ITEM}>
                <PencilLine aria-hidden />
                {t('mine.rename')}
              </DropdownMenu.Item>
              <DropdownMenu.Item onSelect={() => change({ id, isPublic: !isPublic }, { onError: onFail })} className={ITEM}>
                <Conditional>
                  <Conditional.If condition={isPublic}>
                    <EyeOff aria-hidden />
                  </Conditional.If>
                  <Conditional.Else>
                    <Eye aria-hidden />
                  </Conditional.Else>
                </Conditional>
                {t(isPublic ? 'mine.hide' : 'mine.show')}
              </DropdownMenu.Item>
              <DropdownMenu.Item tone="danger" onSelect={() => remove(id, { onError: onFail })} className={ITEM}>
                <Trash2 aria-hidden />
                {t('mine.remove')}
              </DropdownMenu.Item>
            </DropdownMenu.Content>
          </DropdownMenu>
        </PaletteCard>
      </Conditional.Else>
    </Conditional>
  );
};
