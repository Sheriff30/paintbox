import { type CSSProperties, type FC, type FormEvent, useState } from 'react';

import { Button, Dialog, Input, Switch } from '@components/ui';
import { Conditional } from '@components/utils';

import { useAppTranslation } from '@hooks/shared';

import type { NoticeState, PaintboxState } from '@views/paint';
import { PALETTE_NAME_MAX } from '@constants';
import { useKeepMutation } from '@hooks/mutations';
import { hueName } from '@utils';

type Props = { open: boolean; onClose: () => void; state: PaintboxState; notice: NoticeState };

const Form: FC<Omit<Props, 'open'>> = ({ onClose, state: { colors, mode }, notice }) => {
  const { t } = useAppTranslation('paintbox');
  const { mutate, isPending, isError } = useKeepMutation();
  const [name, setName] = useState(() => t(`hues.${hueName(colors)}`));
  const [isPublic, setIsPublic] = useState(false);
  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!name.trim()) return;
    mutate(
      { name: name.trim(), mode, colors, isPublic },
      {
        onSuccess: () => {
          notice.show(t('save.done'));
          onClose();
        },
      },
    );
  };
  return (
    <form onSubmit={handleSubmit}>
      <div aria-hidden className="seen">
        {colors.map((hex, well) => (
          <span key={well} style={{ '--from': hex } as CSSProperties} />
        ))}
      </div>
      <label className="type-14 mt-5 block font-bold">
        {t('save.name')}
        <Input
          dir="auto"
          value={name}
          maxLength={PALETTE_NAME_MAX}
          required
          onChange={({ target }) => setName(target.value)}
          className="mt-1.5 h-11 font-normal"
        />
      </label>
      <label className="my-5 flex cursor-pointer items-center justify-between gap-4">
        <span>
          <span className="type-14 block font-bold">{t('save.show')}</span>
          <span className="text-fg-muted">{t('save.showHint')}</span>
        </span>
        <Switch checked={isPublic} onCheckedChange={setIsPublic} />
      </label>
      <Conditional.If condition={isError}>
        <p role="alert" className="text-danger mb-3">
          {t('failed')}
        </p>
      </Conditional.If>
      <Button type="submit" tone="accent" size="lg" loading={isPending} className="w-full">
        {t('save.keep')}
      </Button>
    </form>
  );
};

export const SaveDialog: FC<Props> = ({ open, ...props }) => {
  const { t } = useAppTranslation('paintbox');
  return (
    <Dialog open={open} onOpenChange={props.onClose}>
      <Dialog.Content size="sm" title={t('save.title')}>
        <Form {...props} />
      </Dialog.Content>
    </Dialog>
  );
};
