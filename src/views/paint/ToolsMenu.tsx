import type { FC } from 'react';

import { DropdownMenu } from '@components/ui';

import { useAppTranslation } from '@hooks/shared';

import { Bookmark, Contrast, Eye, ImageIcon, Layers, Wrench } from 'lucide-react';

export type Tool = 'save' | 'shades' | 'contrast' | 'sight' | 'photo';
const TOOLS = [
  { tool: 'save', icon: Bookmark },
  { tool: 'shades', icon: Layers },
  { tool: 'contrast', icon: Contrast },
  { tool: 'sight', icon: Eye },
  { tool: 'photo', icon: ImageIcon },
] as const;

/** What else can be done with these five colours. */
export const ToolsMenu: FC<{ onOpen: (tool: Tool) => void }> = ({ onOpen }) => {
  const { t } = useAppTranslation('paintbox');
  return (
    <DropdownMenu modal={false}>
      <DropdownMenu.Trigger aria-label={t('tools.open')} className="pill tools-button type-14">
        <Wrench aria-hidden className="size-5" />
        <span>{t('tools.open')}</span>
      </DropdownMenu.Trigger>
      <DropdownMenu.Content align="end" sideOffset={8} collisionPadding={12} className="bg-surface w-64 p-2">
        {TOOLS.map(({ tool, icon: ToolIcon }) => (
          <DropdownMenu.Item key={tool} onSelect={() => onOpen(tool)} className="text-md h-11 gap-3 px-3 font-medium [&_svg]:size-5">
            <ToolIcon aria-hidden />
            {t(`tools.${tool}`)}
          </DropdownMenu.Item>
        ))}
      </DropdownMenu.Content>
    </DropdownMenu>
  );
};
