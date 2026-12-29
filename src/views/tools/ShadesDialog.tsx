import { type CSSProperties, type FC, useState } from 'react';

import { Button, Dialog } from '@components/ui';

import { useAppTranslation } from '@hooks/shared';

import { Choice } from '@views/shell';
import type { CopyState, PaintboxState } from '@views/paint';
import { cn, inkOn, shadesOf, type ShadesFormat, writeShades } from '@utils';

const FORMATS: ShadesFormat[] = ['css', 'tailwind', 'json', 'design'];

type Props = { open: boolean; onClose: () => void; state: PaintboxState; copy: CopyState };

/** Each colour from nearly white to nearly black, and all of them as code. */
export const ShadesDialog: FC<Props> = ({ open, onClose, state: { colors }, copy: { copy } }) => {
  const { t } = useAppTranslation('paintbox');
  const [format, setFormat] = useState<ShadesFormat>('css');
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <Dialog.Content title={t('shades.title')} description={t('shades.text')} className="max-w-5xl">
        <div className="shades">
          {colors.map((color, well) => (
            <ul key={well} aria-label={color}>
              {shadesOf(color).map(({ step, hex, isOwn }) => (
                <li key={step}>
                  <button
                    type="button"
                    aria-label={t('copyName', { name: hex })}
                    style={{ '--from': hex } as CSSProperties}
                    onClick={() => void copy(hex, hex)}
                    className={cn('shade type-13', `ink-${inkOn(hex)}`, isOwn && 'is-own')}
                  >
                    <span>{step}</span>
                    <span className="shade-code">{hex}</span>
                  </button>
                </li>
              ))}
            </ul>
          ))}
        </div>
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <Choice
            label={t('shades.format')}
            value={format}
            onChange={(value) => setFormat(value as ShadesFormat)}
            options={FORMATS.map((each) => ({ value: each, label: t(`shades.${each}`) }))}
          />
          <Button
            size="lg"
            onClick={() => void copy(writeShades(colors, format), t('palette'), t('shades.done', { format: t(`shades.${format}`) }))}
          >
            {t('shades.copy')}
          </Button>
        </div>
      </Dialog.Content>
    </Dialog>
  );
};
