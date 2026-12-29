import type { CSSProperties, FC } from 'react';

import { Dialog } from '@components/ui';
import { Conditional } from '@components/utils';

import { useAppTranslation } from '@hooks/shared';

import type { PaintboxState } from '@views/paint';
import { SIGHTS } from '@constants';
import { mixedUp, seenBy } from '@utils';

type Props = { open: boolean; onClose: () => void; state: PaintboxState };

/** The five colours as people see them who don't see every colour, and which two would look the same to them. */
export const SightDialog: FC<Props> = ({ open, onClose, state: { colors } }) => {
  const { t } = useAppTranslation('paintbox');
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <Dialog.Content title={t('sight.title')} description={t('sight.text')} className="max-w-2xl">
        <ul className="space-y-5">
          {SIGHTS.map((sight) => {
            const pairs = mixedUp(colors, sight);
            return (
              <li key={sight}>
                <p className="type-16 font-bold">{t(`sight.${sight}.name`)}</p>
                <p className="type-14 text-fg-muted">{t(`sight.${sight}.about`)}</p>
                <div aria-hidden className="seen">
                  {colors.map((hex, well) => (
                    <span key={well} style={{ '--from': seenBy(hex, sight) } as CSSProperties} />
                  ))}
                </div>
                <Conditional.If condition={pairs.length > 0}>
                  <p className="type-14 text-danger mt-1.5 font-bold">
                    {t('sight.same', { pairs: pairs.map(([one, other]) => `${colors[one]} = ${colors[other]}`).join(', ') })}
                  </p>
                </Conditional.If>
              </li>
            );
          })}
        </ul>
      </Dialog.Content>
    </Dialog>
  );
};
