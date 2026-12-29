import type { CSSProperties, FC, KeyboardEvent, ReactElement, ReactNode } from 'react';

import { Tooltip } from '@components/ui';
import { Conditional } from '@components/utils';

import { useAppTranslation } from '@hooks/shared';

import { AccountMenu, Brand, NavItems } from '@views/shell';

import { CopyMenu } from './CopyMenu';
import { Icon } from '@assets/paint';
import type { CopyState } from './useCopy';
import type { PaintboxState } from './usePaintbox';

import { Moon } from 'lucide-react';

export type View = 'palette' | 'preview';
const VIEWS: View[] = ['palette', 'preview'];
const IS_MAC = /Mac|iPhone|iPad/.test(navigator.userAgent);

/** A button with its name in a tooltip, and the keys that do the same. */
const Tipped: FC<{ name: string; keys?: string; children: ReactElement }> = ({ name, keys, children }) => (
  <Tooltip
    sideOffset={10}
    className="tip"
    content={
      <>
        {name}
        <Conditional.If condition={!!keys}>
          <span className="ms-2 opacity-80">{keys}</span>
        </Conditional.If>
      </>
    }
  >
    {children}
  </Tooltip>
);

type Props = {
  state: PaintboxState;
  copy: CopyState;
  view: View;
  onView: (view: View) => void;
  isNight: boolean;
  onNight: () => void;
  tools: ReactNode;
};

export const PaintBar: FC<Props> = ({ state, copy, view, onView, isNight, onNight, tools }) => {
  const { t, isRTL } = useAppTranslation('paintbox');
  const { colors, canUndo, canRedo, travel } = state;
  const handleArrow = ({ key, currentTarget }: KeyboardEvent<HTMLDivElement>) => {
    if (key !== 'ArrowLeft' && key !== 'ArrowRight') return;
    const other = view === 'palette' ? 'preview' : 'palette';
    onView(other);
    currentTarget.querySelector<HTMLElement>(`[data-view=${other}]`)?.focus();
  };
  const command = IS_MAC ? '⌘' : 'Ctrl+';

  return (
    <header className="paint-bar">
      <div className="bar-brand">
        <Brand />
        <span aria-hidden className="dots">
          {colors.map((hex, well) => (
            <span key={well} style={{ '--dot': hex } as CSSProperties} />
          ))}
        </span>
      </div>
      <div className="bar-view">
        <div role="tablist" aria-label={t('view')} onKeyDown={handleArrow} className="tabs">
          {VIEWS.map((each) => (
            <button
              key={each}
              type="button"
              role="tab"
              id={`tab-${each}`}
              data-view={each}
              aria-selected={each === view}
              aria-controls="view"
              tabIndex={each === view ? 0 : -1}
              onClick={() => onView(each)}
              className="pill tab type-14"
            >
              <Icon name={each} />
              {t(`views.${each}`)}
            </button>
          ))}
        </div>
        <Conditional.If condition={view === 'preview'}>
          <Tipped name={t('night')}>
            <button type="button" aria-label={t('night')} aria-pressed={isNight} onClick={onNight} className="pill round night">
              <Moon aria-hidden className="size-5" />
            </button>
          </Tipped>
        </Conditional.If>
      </div>
      <div className="bar-more">
        {tools}
        <AccountMenu isCompact className="pill round">
          <NavItems />
        </AccountMenu>
      </div>
      <div className="bar-actions">
        <div role="group" aria-label={t('history')} className="flex gap-1">
          <Tipped name={t('undo')} keys={`${command}Z`}>
            <button type="button" aria-label={t('undo')} disabled={!canUndo} onClick={() => travel(-1)} className="pill round">
              <Icon name={isRTL ? 'redo' : 'undo'} />
            </button>
          </Tipped>
          <Tipped name={t('redo')} keys={`${IS_MAC ? '⇧⌘' : 'Ctrl+Shift+'}Z`}>
            <button type="button" aria-label={t('redo')} disabled={!canRedo} onClick={() => travel(1)} className="pill round">
              <Icon name={isRTL ? 'undo' : 'redo'} />
            </button>
          </Tipped>
        </div>
        <CopyMenu state={state} copy={copy} />
      </div>
    </header>
  );
};
