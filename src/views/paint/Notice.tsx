import type { FC } from 'react';

import { Conditional } from '@components/utils';

import { Icon } from '@assets/paint';
import type { NoticeState } from './useNotice';

import { CircleAlert } from 'lucide-react';

/** One message at a time, and the one place that speaks to a screen reader. */
export const Notice: FC<{ notice: NoticeState }> = ({ notice: { shown, spoken } }) => (
  <>
    <p aria-live="polite" className="sr-only">
      {spoken}
    </p>
    <Conditional.If condition={!!shown}>
      <div key={shown?.id} aria-hidden className="notice">
        <Conditional>
          <Conditional.If condition={!!shown?.isBad}>
            <CircleAlert className="size-5 shrink-0" />
          </Conditional.If>
          <Conditional.Else>
            <Icon name="check" />
          </Conditional.Else>
        </Conditional>
        <bdi>{shown?.text}</bdi>
      </div>
    </Conditional.If>
  </>
);
