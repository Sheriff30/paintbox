import { type FC, useState } from 'react';

import { Popover } from '@components/ui';

import { useAppTranslation } from '@hooks/shared';

import { Icon } from '@assets/paint';
import { writeAddress } from '@utils';

import type { CopyState } from './useCopy';
import type { PaintboxState } from './usePaintbox';

const TICK = 600;

/** All five colours at once, as whatever they are needed as. */
export const CopyMenu: FC<{ state: PaintboxState; copy: CopyState }> = ({ state: { colors, mode }, copy: { copied, copy } }) => {
  const { t } = useAppTranslation('paintbox');
  const [isOpen, setIsOpen] = useState(false);
  const css = `:root {\n${colors.map((hex, well) => `  --color-${well + 1}: ${hex};`).join('\n')}\n}\n`;
  const choices = [
    { key: 'css', text: css, preview: `--color-1: ${colors[0]};` },
    { key: 'hex', text: colors.join(', '), preview: colors.join(', ') },
    { key: 'link', text: `${window.location.origin}/${writeAddress(mode, colors)}`, preview: null },
  ] as const;

  const handleCopy = async (key: (typeof choices)[number]['key'], text: string) => {
    if (await copy(text, t('palette'), t(`copyAs.${key}Done`))) setTimeout(() => setIsOpen(false), TICK);
  };

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <Popover.Trigger aria-label={t('copyPalette')} className="pill copy-all type-14">
        <Icon name="copyAll" />
        <span>{t('copyPalette')}</span>
      </Popover.Trigger>
      <Popover.Content align="end" sideOffset={8} collisionPadding={12} className="copy-menu">
        <p className="type-13 text-fg-muted px-3 pt-2 pb-1 font-bold">{t('copyAs.title')}</p>
        {choices.map(({ key, text, preview }) => (
          <button key={key} type="button" onClick={() => void handleCopy(key, text)} className="copy-choice">
            <span className="min-w-0 grow">
              <span className="type-16 block font-bold">{t(`copyAs.${key}`)}</span>
              <bdi className="type-14 text-fg-muted block truncate">{preview ?? t('copyAs.linkHint')}</bdi>
            </span>
            <Icon name="check" className={copied === text ? '' : 'invisible'} />
          </button>
        ))}
      </Popover.Content>
    </Popover>
  );
};
