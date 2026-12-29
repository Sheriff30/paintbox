import { Button, Spinner } from '@components/ui';
import { EmptyState } from '@components/shared';
import { Conditional } from '@components/utils';

import { KitLink } from '@contexts';
import { useAppTranslation } from '@hooks/shared';

import { Notice, useCopy, useNotice } from '@views/paint';
import { MineCard, WallFrame } from '@views/wall';
import { useMineQuery } from '@hooks/queries';

function MinePage() {
  const { t } = useAppTranslation('paintbox');
  const { data: palettes, isPending, isError, refetch } = useMineQuery();
  const notice = useNotice();
  const copy = useCopy(notice);
  return (
    <WallFrame at="mine" title={t('mine.title')} text={t('mine.text')}>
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
      <Conditional.If condition={palettes?.length === 0}>
        <EmptyState titleAs="h2" title={t('mine.empty')} description={t('mine.emptyHint')}>
          <EmptyState.Actions>
            <Button asChild tone="accent" size="lg">
              <KitLink href="/">{t('mine.start')}</KitLink>
            </Button>
          </EmptyState.Actions>
        </EmptyState>
      </Conditional.If>
      <ul className="cards">
        {palettes?.map((palette) => (
          <li key={palette.id}>
            <MineCard palette={palette} copy={copy} onFail={() => notice.show(t('failed'), true)} />
          </li>
        ))}
      </ul>
      <Notice notice={notice} />
    </WallFrame>
  );
}

export default MinePage;
