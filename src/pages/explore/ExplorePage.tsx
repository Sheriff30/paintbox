import { useSearchParams } from 'react-router';

import { Button, Spinner } from '@components/ui';
import { EmptyState } from '@components/shared';
import { Conditional } from '@components/utils';

import { useAppTranslation } from '@hooks/shared';

import { Notice, useCopy, useNotice } from '@views/paint';
import { Choice } from '@views/shell';
import { PaletteCard, WallFrame } from '@views/wall';
import { WALL_SORTS } from '@constants';
import { useLikeMutation } from '@hooks/mutations';
import { useWallQuery } from '@hooks/queries';
import { cn, MODES } from '@utils';

import { Heart } from 'lucide-react';

/** The wall: palettes people chose to show. */
function ExplorePage() {
  const { t } = useAppTranslation('paintbox');
  const [params, setParams] = useSearchParams();
  const mode = MODES.find((each) => each === params.get('mode')) ?? null;
  const sort = WALL_SORTS.find((each) => each === params.get('sort')) ?? 'new';
  const { data, isPending, isError, refetch, fetchNextPage, hasNextPage, isFetchingNextPage } = useWallQuery(mode, sort);
  const { mutate: like } = useLikeMutation();
  const notice = useNotice();
  const copy = useCopy(notice);
  const palettes = data?.pages.flatMap((page) => page.palettes) ?? [];

  const set = (key: string, value: string | null) =>
    setParams(
      (then) => {
        const next = new URLSearchParams(then);
        if (value) next.set(key, value);
        else next.delete(key);
        return next;
      },
      { replace: true, preventScrollReset: true },
    );

  return (
    <WallFrame
      at="wall"
      title={t('wall.title')}
      text={t('wall.text')}
      tools={
        <Choice
          label={t('wall.sort')}
          value={sort}
          onChange={(value) => set('sort', value === 'new' ? null : value)}
          options={WALL_SORTS.map((each) => ({ value: each, label: t(`wall.${each}`) }))}
        />
      }
    >
      <div role="group" aria-label={t('type')} className="mb-6 flex flex-wrap gap-1">
        {[null, ...MODES].map((each) => (
          <button key={each ?? 'all'} type="button" aria-pressed={each === mode} onClick={() => set('mode', each)} className="pill type-14">
            <Conditional.If condition={!!each}>
              <img src={`/modes/${each}.svg`} alt="" width={24} height={24} />
            </Conditional.If>
            {t(each ? `modes.${each}` : 'wall.every')}
          </button>
        ))}
      </div>
      <Conditional.If condition={isPending}>
        <Spinner size="lg" className="mx-auto my-24" />
      </Conditional.If>
      <Conditional.If condition={isError}>
        <EmptyState titleAs="h2" kind="error" title={t('failed')}>
          <EmptyState.Actions>
            <Button onClick={() => void refetch()}>{t('retry')}</Button>
          </EmptyState.Actions>
        </EmptyState>
      </Conditional.If>
      <ul className="cards">
        {palettes.map((palette) => (
          <li key={palette.id}>
            <PaletteCard
              palette={palette}
              copy={copy}
              about={palette.isMine ? t('wall.yours') : t('wall.by', { name: palette.author ?? t('app') })}
            >
              <button
                type="button"
                aria-pressed={palette.isLiked}
                aria-label={t('wall.like', { name: palette.name })}
                onClick={() => like({ id: palette.id, isOn: !palette.isLiked }, { onError: () => notice.show(t('failed'), true) })}
                className="pill like type-14"
              >
                <Heart aria-hidden className={cn('size-5', palette.isLiked && 'fill-current')} />
                {palette.likes}
              </button>
            </PaletteCard>
          </li>
        ))}
      </ul>
      <Conditional.If condition={hasNextPage}>
        <Button size="lg" loading={isFetchingNextPage} onClick={() => void fetchNextPage()} className="mx-auto mt-10 flex">
          {t('wall.more')}
        </Button>
      </Conditional.If>
      <Notice notice={notice} />
    </WallFrame>
  );
}

export default ExplorePage;
