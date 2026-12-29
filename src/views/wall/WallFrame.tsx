import type { FC, ReactNode } from 'react';

import { KitLink } from '@contexts';
import { useAppTranslation } from '@hooks/shared';

import { AccountMenu, Brand, MadeBy, NavItems } from '@views/shell';

const LINKS = [
  { key: 'paint', path: '/' },
  { key: 'wall', path: '/explore' },
  { key: 'mine', path: '/mine' },
] as const;

type Props = { at: 'wall' | 'mine'; title: string; text: string; tools?: ReactNode; children: ReactNode };

/** The pages around the tool: what people made, and what this person kept. */
export const WallFrame: FC<Props> = ({ at, title, text, tools, children }) => {
  const { t } = useAppTranslation('paintbox');
  return (
    <div className="wall-page">
      <header className="wall-bar">
        <KitLink href="/" className="focus-ring">
          <Brand />
        </KitLink>
        <nav aria-label={t('pages')} className="wall-links">
          {LINKS.map(({ key, path }) => (
            <KitLink key={key} href={path} aria-current={key === at ? 'page' : undefined} className="pill type-14">
              {t(`nav.${key}`)}
            </KitLink>
          ))}
        </nav>
        <AccountMenu isCompact className="pill round">
          <NavItems />
        </AccountMenu>
      </header>
      <main id="main" tabIndex={-1} className="grow outline-none">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-6">
          <div>
            <h1 className="wall-title">{title}</h1>
            <p className="type-16 text-fg-muted mt-2 max-w-120">{text}</p>
          </div>
          {tools}
        </div>
        {children}
      </main>
      <MadeBy className="mt-16" />
    </div>
  );
};
