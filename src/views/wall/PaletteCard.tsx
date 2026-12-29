import type { CSSProperties, FC, ReactNode } from 'react';

import type { WallPalette } from '@app-types';

import { KitLink } from '@contexts';
import { useAppTranslation } from '@hooks/shared';

import type { CopyState } from '@views/paint';
import { cn, inkOn, writeAddress } from '@utils';

type Props = { palette: Pick<WallPalette, 'name' | 'mode' | 'colors'>; copy: CopyState; about?: ReactNode; children: ReactNode };

/** Five strips of paint. The one under the pointer widens to show its code, which a press copies. */
export const PaletteCard: FC<Props> = ({ palette: { name, mode, colors }, copy: { copied, copy }, about, children }) => {
  const { t } = useAppTranslation('paintbox');
  return (
    <article className="card">
      <div className="strips">
        {colors.map((hex, well) => (
          <button
            key={well}
            type="button"
            aria-label={t('copyName', { name: hex })}
            style={{ '--from': hex } as CSSProperties}
            onClick={() => void copy(hex, hex)}
            className={cn('strip', `ink-${inkOn(hex)}`)}
          >
            <span className="type-13">{copied === hex ? '✓' : hex}</span>
          </button>
        ))}
      </div>
      <div className="flex items-start justify-between gap-3 pt-3">
        <div className="min-w-0">
          <h2 className="type-19 truncate">
            <KitLink href={`/${writeAddress(mode, colors)}`} className="card-link">
              <bdi>{name}</bdi>
            </KitLink>
          </h2>
          <p className="type-14 text-fg-muted truncate">{about ?? t(`modes.${mode}`)}</p>
        </div>
        <div className="flex shrink-0 gap-1">{children}</div>
      </div>
    </article>
  );
};
