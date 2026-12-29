import type { CSSProperties, FC } from 'react';

import { useAppTranslation } from '@hooks/shared';

import { contrast, readable, rolesOf } from '@utils';

import { Clough, Edge, Hills, Peak, Water } from '@assets/paint';

const WALKS = [
  { key: 'edge', art: Edge },
  { key: 'water', art: Water },
  { key: 'clough', art: Clough },
] as const;
const COLUMNS = ['walks', 'company', 'help'] as const;
const LINKS = [0, 1, 2];

/** A picture of a page in the palette's colours. Nothing on it works, so a screen reader hears one sentence instead. */
export const Sample: FC<{ colors: string[]; isNight: boolean }> = ({ colors, isNight }) => {
  const { t } = useAppTranslation('paintbox');
  const jobs = rolesOf(colors, isNight);
  const [page, cards, buttons, footer, text] = [
    colors[jobs.page],
    colors[jobs.cards],
    colors[jobs.buttons],
    colors[jobs.footer],
    colors[jobs.text],
  ];
  // The hills go from light to dark whichever job each colour does.
  const [far, near] =
    contrast(buttons, colors[jobs[isNight ? 'page' : 'text']]) >= contrast(footer, colors[jobs[isNight ? 'page' : 'text']])
      ? [buttons, footer]
      : [footer, buttons];
  const style = {
    '--s-page': page,
    '--s-text': text,
    '--s-cards': cards,
    '--s-on-cards': readable(cards, text, page),
    '--s-buttons': buttons,
    '--s-on-buttons': readable(buttons, page, text),
    '--s-footer': footer,
    '--s-on-footer': readable(footer, page, text),
    '--s-light': isNight ? text : page,
    '--s-dark': isNight ? page : text,
    '--s-far': far,
    '--s-near': near,
  } as CSSProperties;

  return (
    <div
      role="img"
      aria-label={`${t('sample.sentence', { page, text, cards, buttons, footer })}${isNight ? t('sample.night') : ''}`}
      style={style}
      className="sample"
    >
      <div aria-hidden className="sample-page">
        <div className="sample-nav">
          <span className="sample-logo">
            <Peak />
            {t('sample.name')}
          </span>
          <span className="sample-links type-14">
            <span>{t('sample.routes')}</span>
            <span>{t('sample.maps')}</span>
            <span>{t('sample.journal')}</span>
          </span>
          <span className="sample-button is-small type-14">{t('sample.app')}</span>
        </div>
        <div className="sample-hero">
          <div className="sample-intro">
            <p className="sample-h1">{t('sample.title')}</p>
            <p className="sample-lead">{t('sample.text')}</p>
            <p className="sample-buttons">
              <span className="sample-button is-full">{t('sample.plan')}</span>
              <span className="sample-button">{t('sample.see')}</span>
            </p>
          </div>
          <Hills />
        </div>
        <div className="sample-walks">
          <div className="sample-heading">
            <p className="sample-h2">{t('sample.near')}</p>
            <p className="type-16 font-bold">{t('sample.all')}</p>
          </div>
          <div className="sample-cards">
            {WALKS.map(({ key, art: Art }) => (
              <div key={key} className="sample-card">
                <Art />
                <div className="px-3 py-2.5">
                  <p className="type-19">{t(`sample.${key}.name`)}</p>
                  <p className="type-14 mt-2">{t(`sample.${key}.about`)}</p>
                  <span className="sample-tag type-13">{t(`sample.${key}.tag`)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="sample-footer">
          <div className="sample-call">
            <p className="sample-h2 max-w-80">{t('sample.last')}</p>
            <span className="sample-button is-page">{t('sample.plan')}</span>
          </div>
          <div className="sample-columns type-14">
            <div>
              <span className="sample-logo">
                <Peak />
                {t('sample.name')}
              </span>
              <p className="mt-3 max-w-52">{t('sample.motto')}</p>
            </div>
            {COLUMNS.map((column) => (
              <div key={column}>
                <p className="font-bold">{t(`sample.columns.${column}.title`)}</p>
                {LINKS.map((link) => (
                  <p key={link} className="mt-2">
                    {t(`sample.columns.${column}.links.${link}`)}
                  </p>
                ))}
              </div>
            ))}
          </div>
          <p className="type-13 mt-10 font-bold">{t('sample.legal')}</p>
        </div>
      </div>
    </div>
  );
};
