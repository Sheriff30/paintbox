import { type MouseEvent, useState } from 'react';

import { useAppTranslation } from '@hooks/shared';

import { Controls, Notice, PaintBar, Sample, type Tool, ToolsMenu, useCopy, useNotice, usePaintbox, type View, Well } from '@views/paint';
import { MadeBy } from '@views/shell';
import { ContrastDialog, PhotoDialog, SaveDialog, ShadesDialog, SightDialog } from '@views/tools';
import { roleOf, rolesOf } from '@utils';

/** The tool: five wells of colour, or the same five on a page. */
function PaintPage() {
  const { t } = useAppTranslation('paintbox');
  const notice = useNotice();
  const state = usePaintbox(notice);
  const copy = useCopy(notice);
  const [view, setView] = useState<View>('palette');
  const [isNight, setIsNight] = useState(false);
  const [tool, setTool] = useState<Tool | null>(null);
  const isPreview = view === 'preview';
  const jobs = rolesOf(state.landed, isNight);
  const close = () => setTool(null);
  /** A button lets go of the focus after a mouse, so that the next Space still makes new colours. */
  const handleClick = ({ detail, target }: MouseEvent) => {
    const button = (target as Element).closest('button');
    if (detail > 0 && button && !button.ariaHasPopup) button.blur();
  };

  return (
    <div data-view={view} onClick={handleClick} className="paint">
      <PaintBar
        state={state}
        copy={copy}
        view={view}
        onView={setView}
        isNight={isNight}
        onNight={() => setIsNight(!isNight)}
        tools={<ToolsMenu onOpen={setTool} />}
      />
      <main id="main" tabIndex={-1} className="paint-main">
        <h1 className="sr-only">{t('title')}</h1>
        <div id="view" role="tabpanel" aria-labelledby={`tab-${view}`} className="paint-view">
          <ul className="wells">
            {state.colors.map((_hex, well) => (
              <Well key={well} well={well} state={state} copy={copy} role={isPreview ? roleOf(jobs, well) : undefined} />
            ))}
          </ul>
          <div hidden={!isPreview} className="sample-frame">
            <Sample colors={state.colors} isNight={isNight} />
          </div>
        </div>
        <Controls state={state} />
      </main>
      <MadeBy className="made" />
      <Notice notice={notice} />
      <SaveDialog open={tool === 'save'} onClose={close} state={state} notice={notice} />
      <ShadesDialog open={tool === 'shades'} onClose={close} state={state} copy={copy} />
      <ContrastDialog open={tool === 'contrast'} onClose={close} state={state} />
      <SightDialog open={tool === 'sight'} onClose={close} state={state} />
      <PhotoDialog open={tool === 'photo'} onClose={close} state={state} />
    </div>
  );
}

export default PaintPage;
