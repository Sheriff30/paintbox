import type { CSSProperties, FC } from 'react';

import { Conditional } from '@components/utils';

import type { Role } from '@app-types';

import { useAppTranslation } from '@hooks/shared';

import { Icon } from '@assets/paint';
import { cn, inkOn } from '@utils';

import type { CopyState } from './useCopy';
import type { PaintboxState } from './usePaintbox';

type Props = {
  well: number;
  state: PaintboxState;
  copy: CopyState;
  /** In the strip over the sample page, with the job it does there. */ role?: Role;
};

/** One colour: its lock, and its code to copy. A new colour runs down it like paint. */
export const Well: FC<Props> = ({ well, state: { colors, labels, pour, locks, toggleLock }, copy: { copied, copy }, role }) => {
  const { t } = useAppTranslation('paintbox');
  const [target, label, turn, isLocked] = [colors[well], labels[well], pour.turns[well], locks[well]];
  const isTicked = copied === label;
  const handleCopy = () => void copy(label, label);

  return (
    <li className={cn('well-slot', role && 'is-strip')}>
      <div
        className={cn('well', `ink-${inkOn(label)}`)}
        style={{ '--from': pour.from[well], '--to': target, '--turn': turn ?? 0 } as CSSProperties}
      >
        <Conditional.If condition={turn !== null}>
          <span key={pour.id} aria-hidden className="pour" />
        </Conditional.If>
        <button
          type="button"
          aria-pressed={isLocked}
          aria-label={t('lockName', { color: label })}
          onClick={() => toggleLock(well)}
          className="lock"
        >
          <span className="lock-icon">
            <Icon name={isLocked ? 'shut' : 'open'} />
            <Icon name={isLocked ? 'open' : 'shut'} />
          </span>
          <span className="lock-word type-19">{t(isLocked ? 'locked' : 'lock')}</span>
        </button>
        <button type="button" aria-label={t('copyName', { name: label })} onClick={handleCopy} className="code">
          <span dir="ltr" className="code-text">
            {label}
          </span>
          <span className="code-icon">
            <Icon name={isTicked ? 'check' : 'copy'} />
          </span>
        </button>
      </div>
      <Conditional.If condition={!!role}>
        <p className="job type-13">
          <span>{t(`roles.${role ?? 'page'}`)}</span>
          <button type="button" aria-label={t('copyName', { name: label })} onClick={handleCopy} className="job-code">
            {label}
          </button>
        </p>
      </Conditional.If>
    </li>
  );
};
