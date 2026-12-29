import { type FC, useRef, useState } from 'react';

import { Popover } from '@components/ui';
import { Conditional } from '@components/utils';

import type { Mode } from '@app-types';

import { useAppTranslation } from '@hooks/shared';

import { Icon } from '@assets/paint';
import { cn, MODES } from '@utils';

import type { PaintboxState } from './usePaintbox';

import { ChevronUp } from 'lucide-react';

const Diagram: FC<{ mode: Mode }> = ({ mode }) => <img src={`/modes/${mode}.svg`} alt="" width={32} height={32} className="diagram" />;

/** The five ways to mix, what the one under the pointer does, and the button that mixes. */
export const Controls: FC<{ state: PaintboxState }> = ({ state: { picked, isWaiting, pick, generate } }) => {
  const { t } = useAppTranslation('paintbox');
  const [peeked, setPeeked] = useState<Mode | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const chosen = useRef<HTMLInputElement>(null);
  const spoken = peeked ?? picked;
  const handleOpen = (event: Event) => {
    event.preventDefault();
    chosen.current?.focus();
  };

  /** The same choice twice: a row of cells where there is room, and a list that opens where there isn't. */
  const modes = (group: string) =>
    MODES.map((mode) => (
      <label key={mode} className="mode" onPointerEnter={() => setPeeked(mode)} onPointerLeave={() => setPeeked(null)}>
        <input
          ref={mode === picked && group === 'list' ? chosen : undefined}
          type="radio"
          name={`mode-${group}`}
          value={mode}
          checked={mode === picked}
          aria-describedby={`${group}-${mode}`}
          onChange={() => pick(mode)}
          className="sr-only"
        />
        <Diagram mode={mode} />
        <span className="mode-name">{t(`modes.${mode}`)}</span>
        <span id={`${group}-${mode}`} className={cn(group === 'cells' ? 'sr-only' : 'mode-about')}>
          {t(`about.${mode}`)}
        </span>
        <Icon name="check" className="mode-tick" />
      </label>
    ));

  return (
    <div className="controls">
      <fieldset className="mode-cells">
        <legend className="sr-only">{t('type')}</legend>
        {modes('cells')}
      </fieldset>
      <div className="mode-menu">
        <Popover open={isOpen} onOpenChange={setIsOpen}>
          <Popover.Trigger className="mode-button">
            <Diagram mode={picked} />
            <span className="min-w-0 grow text-start">
              <span className={cn('type-13 block', isWaiting ? 'text-go' : 'text-fg-muted')}>{t(isWaiting ? 'tapGenerate' : 'type')}</span>
              <span className="type-14 block font-bold">{t(`modes.${picked}`)}</span>
            </span>
            <ChevronUp aria-hidden className="size-5" />
          </Popover.Trigger>
          <Popover.Content align="start" sideOffset={8} collisionPadding={8} onOpenAutoFocus={handleOpen} className="mode-list">
            {/* An arrow only moves the choice; a tap or Enter also closes. */}
            <fieldset onPointerUp={() => setTimeout(() => setIsOpen(false))} onKeyDown={({ key }) => key === 'Enter' && setIsOpen(false)}>
              <legend className="sr-only">{t('type')}</legend>
              {modes('list')}
            </fieldset>
          </Popover.Content>
        </Popover>
      </div>
      <p className="caption">
        <Conditional.If condition={isWaiting && spoken === picked}>
          <span className="type-14 text-go block font-bold">{t('pressGenerate')}</span>
        </Conditional.If>
        <span className="text-fg-muted">
          <Conditional.If condition={!!peeked && peeked !== picked}>{t(`modes.${spoken}`)}: </Conditional.If>
          {t(`about.${spoken}`)}
        </span>
      </p>
      <button type="button" onClick={generate} className="generate type-16">
        <Icon name="generate" />
        {t('generate')}
        <kbd className="type-13">{t('space')}</kbd>
      </button>
    </div>
  );
};
