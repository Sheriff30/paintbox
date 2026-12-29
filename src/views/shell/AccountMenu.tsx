import type { FC, ReactNode } from 'react';
import { useLocation } from 'react-router';

import { DropdownMenu } from '@components/ui';
import { Conditional } from '@components/utils';

import { KitLink, THEME_TYPES, useSetLanguage, useTheme } from '@contexts';
import { useAppTranslation, useAuth } from '@hooks/shared';

import { LANGUAGES } from '@constants';
import { FULL_ROUTES_PATH } from '@routes';
import { cn } from '@utils';

import { Languages, LogIn, LogOut, Moon, Sun, UserPlus, UserRound } from 'lucide-react';

const ITEM = 'h-10 gap-3 px-3 text-md [&_svg]:size-4.5';

type Props = {
  /** The look of the button itself, which sits in each app's own bar. */
  className?: string;
  /** Without the words beside the picture, where there is no room for them. */
  isCompact?: boolean;
  /** The app's own entries, first. */
  children?: ReactNode;
};

/** The way in for a visitor, and the person's own menu once signed in. The language and the theme are here too. */
export const AccountMenu: FC<Props> = ({ className, isCompact, children }) => {
  const { t, isRTL } = useAppTranslation('account');
  const { currentUser, isAuthed, signOut } = useAuth();
  const { pathname } = useLocation();
  const { theme, setTheme } = useTheme();
  const setLanguage = useSetLanguage();
  const name = currentUser?.name.trim() || currentUser?.email || '';
  const [initial = ''] = name;
  /** Back to the page they were on, once they are in. */
  const next = `?next=${encodeURIComponent(pathname)}`;
  const other = isRTL ? LANGUAGES.EN : LANGUAGES.AR;
  const isDark = theme === THEME_TYPES.DARK;

  return (
    <DropdownMenu modal={false}>
      <DropdownMenu.Trigger aria-label={isAuthed ? t('open', { name }) : t('guest')} className={cn('account-trigger', className)}>
        <Conditional>
          <Conditional.If condition={isAuthed}>
            <span
              aria-hidden
              className="bg-accent text-accent-fg text-md flex size-8 items-center justify-center rounded-full font-bold uppercase"
            >
              {initial}
            </span>
          </Conditional.If>
          <Conditional.Else>
            <UserRound aria-hidden className="size-4.5" />
            <span className={cn(isCompact && 'sr-only')}>{t('join')}</span>
          </Conditional.Else>
        </Conditional>
      </DropdownMenu.Trigger>
      <DropdownMenu.Content align="end" sideOffset={10} collisionPadding={12} className="bg-surface w-68 p-2">
        <DropdownMenu.Label className="px-3 py-2">
          <bdi className="text-fg text-md block truncate font-semibold">{isAuthed ? name : t('visitor')}</bdi>
          <bdi className="text-fg-muted block text-base font-normal">{isAuthed ? currentUser?.email : t('visitorHint')}</bdi>
        </DropdownMenu.Label>
        <DropdownMenu.Separator />
        <Conditional.If condition={!isAuthed}>
          <DropdownMenu.Item asChild className={ITEM}>
            <KitLink href={`${FULL_ROUTES_PATH.AUTH.SIGN_UP}${next}`}>
              <UserPlus aria-hidden />
              {t('signUp')}
            </KitLink>
          </DropdownMenu.Item>
          <DropdownMenu.Item asChild className={ITEM}>
            <KitLink href={`${FULL_ROUTES_PATH.AUTH.LOGIN}${next}`}>
              <LogIn aria-hidden className="rtl:-scale-x-100" />
              {t('signIn')}
            </KitLink>
          </DropdownMenu.Item>
          <DropdownMenu.Separator />
        </Conditional.If>
        {children}
        <DropdownMenu.Item onSelect={() => setTheme(isDark ? THEME_TYPES.LIGHT : THEME_TYPES.DARK)} className={ITEM}>
          <Conditional>
            <Conditional.If condition={isDark}>
              <Sun aria-hidden />
            </Conditional.If>
            <Conditional.Else>
              <Moon aria-hidden />
            </Conditional.Else>
          </Conditional>
          {t(isDark ? 'light' : 'dark')}
        </DropdownMenu.Item>
        <DropdownMenu.Item lang={other} onSelect={() => setLanguage(other)} className={ITEM}>
          <Languages aria-hidden />
          {t('language')}
        </DropdownMenu.Item>
        <Conditional.If condition={isAuthed}>
          <DropdownMenu.Item onSelect={signOut} className={ITEM}>
            <LogOut aria-hidden className="rtl:-scale-x-100" />
            {t('signOut')}
          </DropdownMenu.Item>
        </Conditional.If>
      </DropdownMenu.Content>
    </DropdownMenu>
  );
};
