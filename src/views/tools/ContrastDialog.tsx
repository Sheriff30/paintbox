import type { CSSProperties, FC } from 'react';

import { Button, Dialog } from '@components/ui';
import { Conditional } from '@components/utils';

import { useAppTranslation } from '@hooks/shared';

import type { PaintboxState } from '@views/paint';
import { cn, contrast, nudge, rolesOf, writeRatio } from '@utils';

import { Check } from 'lucide-react';

type Props = { open: boolean; onClose: () => void; state: PaintboxState };
const grade = (ratio: number) => (ratio >= 7 ? 'AAA' : ratio >= 4.5 ? 'AA' : ratio >= 3 ? 'AA+' : null);

/** Every colour written on every other, and the pairs a page depends on, each with a way to put it right. */
export const ContrastDialog: FC<Props> = ({ open, onClose, state: { colors, replace } }) => {
  const { t } = useAppTranslation('paintbox');
  const jobs = rolesOf(colors);
  const pairs = [
    { key: 'onPage', ground: jobs.page, ink: jobs.text },
    { key: 'cards', ground: jobs.cards, ink: jobs.text },
    { key: 'buttons', ground: jobs.buttons, ink: jobs.page },
    { key: 'footer', ground: jobs.footer, ink: jobs.page },
  ] as const;
  /** The words' colour is what the whole page shares, so the ground under them is what gives. */
  const fix = (ground: number, ink: number) => replace(colors.with(ground, nudge(colors[ground], colors[ink])));

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <Dialog.Content title={t('contrast.title')} description={t('contrast.text')} className="max-w-3xl">
        <ul className="mb-6 grid gap-2 sm:grid-cols-2">
          {pairs.map(({ key, ground, ink }) => {
            const ratio = contrast(colors[ground], colors[ink]);
            return (
              <li key={key} style={{ '--from': colors[ground], '--ink': colors[ink] } as CSSProperties} className="pair">
                <span className="pair-sample type-19">{t(`contrast.${key}`)}</span>
                <span className="type-14 flex items-center gap-2 font-bold">
                  <span dir="ltr">{writeRatio(ratio)}:1</span>
                  <Conditional>
                    <Conditional.If condition={ratio >= 4.5}>
                      <Check aria-label={t('contrast.fine')} className="text-go size-5" />
                    </Conditional.If>
                    <Conditional.Else>
                      <Button size="sm" aria-label={t('contrast.fixName', { name: t(`contrast.${key}`) })} onClick={() => fix(ground, ink)}>
                        {t('contrast.fix')}
                      </Button>
                    </Conditional.Else>
                  </Conditional>
                </span>
              </li>
            );
          })}
        </ul>
        <div className="overflow-x-auto">
          <table className="matrix">
            <caption className="type-14 text-fg-muted mb-2 text-start">{t('contrast.table')}</caption>
            <thead>
              <tr>
                <td />
                {colors.map((hex, well) => (
                  <th key={well} scope="col" className="type-13">
                    {hex}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {colors.map((ground, row) => (
                <tr key={row}>
                  <th scope="row" className="type-13">
                    {ground}
                  </th>
                  {colors.map((ink, column) => {
                    const ratio = contrast(ground, ink);
                    const passed = grade(ratio);
                    return (
                      <td
                        key={column}
                        style={{ '--from': ground, '--ink': ink } as CSSProperties}
                        className={cn('type-14', row === column && 'is-same')}
                      >
                        <Conditional.If condition={row !== column}>
                          <span className="matrix-ratio">{writeRatio(ratio)}</span>
                          <span className={cn('matrix-grade', !passed && 'is-low')}>
                            {passed ? t(`contrast.grades.${passed === 'AA+' ? 'large' : passed}`) : t('contrast.grades.no')}
                          </span>
                        </Conditional.If>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Dialog.Content>
    </Dialog>
  );
};
