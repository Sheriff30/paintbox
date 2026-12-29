import type { FC } from 'react';

import { cn } from '@utils';

export const MadeBy: FC<{ className?: string }> = ({ className }) => (
  <footer lang="en" dir="ltr" className={cn('text-fg-muted text-center text-sm', className)}>
    Made with love by Sherif Fouad
  </footer>
);
