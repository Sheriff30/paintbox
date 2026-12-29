import type { FC } from 'react';

import { DropdownMenu } from '@components/ui';

import { KitLink } from '@contexts';
import { useAppTranslation } from '@hooks/shared';

import { Images, Library, Paintbrush } from 'lucide-react';

const PAGES = [
  { key: 'paint', path: '/', icon: Paintbrush },
  { key: 'wall', path: '/explore', icon: Images },
  { key: 'mine', path: '/mine', icon: Library },
] as const;

/** The app's pages, inside the account menu. */
export const NavItems: FC = () => {
  const { t } = useAppTranslation('paintbox');
  return (
    <>
      {PAGES.map(({ key, path, icon: PageIcon }) => (
        <DropdownMenu.Item key={key} asChild className="text-md h-10 gap-3 px-3 [&_svg]:size-4.5">
          <KitLink href={path}>
            <PageIcon aria-hidden />
            {t(`nav.${key}`)}
          </KitLink>
        </DropdownMenu.Item>
      ))}
      <DropdownMenu.Separator />
    </>
  );
};
