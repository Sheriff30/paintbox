import { type ChangeEvent, type CSSProperties, type DragEvent, type FC, useState } from 'react';

import { Button, Dialog } from '@components/ui';
import { Conditional } from '@components/utils';

import { useAppTranslation } from '@hooks/shared';

import type { PaintboxState } from '@views/paint';
import { colorsIn } from '@utils';

import { ImageUp } from 'lucide-react';

const SIDE = 96;
/** The photo, small, in memory. It never leaves the browser. */
const pixelsOf = async (file: File) => {
  const picture = await createImageBitmap(file);
  const scale = Math.min(1, SIDE / Math.max(picture.width, picture.height));
  const [width, height] = [Math.max(1, Math.round(picture.width * scale)), Math.max(1, Math.round(picture.height * scale))];
  const canvas = document.createElement('canvas');
  [canvas.width, canvas.height] = [width, height];
  const context = canvas.getContext('2d', { willReadFrequently: true });
  if (!context) throw new Error('No canvas');
  context.drawImage(picture, 0, 0, width, height);
  picture.close();
  return context.getImageData(0, 0, width, height).data;
};

type Props = { open: boolean; onClose: () => void; state: PaintboxState };
type Found = { address: string; colors: string[] };

export const PhotoDialog: FC<Props> = ({ open, onClose, state: { colors, locks, replace } }) => {
  const { t } = useAppTranslation('paintbox');
  const [found, setFound] = useState<Found | null>(null);
  const [isBad, setIsBad] = useState(false);

  const read = async (file?: File) => {
    if (!file) return;
    try {
      const inside = colorsIn(await pixelsOf(file));
      if (inside.length < 5) throw new Error('Nothing in it');
      if (found) URL.revokeObjectURL(found.address);
      setFound({ address: URL.createObjectURL(file), colors: inside });
      setIsBad(false);
    } catch {
      setIsBad(true);
    }
  };
  const handleFile = ({ target }: ChangeEvent<HTMLInputElement>) => {
    void read(target.files?.[0]);
    target.value = '';
  };
  const handleDrop = (event: DragEvent) => {
    event.preventDefault();
    void read(event.dataTransfer.files[0]);
  };
  const handleUse = () => {
    if (found)
      replace(
        found.colors.map((hex, well) => (locks[well] ? colors[well] : hex)),
        'random',
      );
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <Dialog.Content title={t('photo.title')} description={t('photo.text')}>
        <label onDragOver={(event) => event.preventDefault()} onDrop={handleDrop} className="photo-drop">
          <input type="file" accept="image/*" onChange={handleFile} className="sr-only" />
          <Conditional>
            <Conditional.If condition={!!found}>
              <img src={found?.address} alt="" className="photo" />
            </Conditional.If>
            <Conditional.Else>
              <ImageUp aria-hidden className="size-8" />
            </Conditional.Else>
          </Conditional>
          <span className="type-14 font-bold">{t(found ? 'photo.another' : 'photo.pick')}</span>
        </label>
        <Conditional.If condition={isBad}>
          <p role="alert" className="text-danger mt-3">
            {t('photo.bad')}
          </p>
        </Conditional.If>
        <Conditional.If condition={!!found}>
          <div role="img" aria-label={found?.colors.join(', ')} className="seen">
            {found?.colors.map((hex, well) => (
              <span key={well} style={{ '--from': hex } as CSSProperties} />
            ))}
          </div>
          <Button tone="accent" size="lg" onClick={handleUse} className="mt-4 w-full">
            {t('photo.use')}
          </Button>
        </Conditional.If>
      </Dialog.Content>
    </Dialog>
  );
};
