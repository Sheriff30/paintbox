import { Suspense } from 'react';
import { Outlet, ScrollRestoration } from 'react-router';

import { Spinner } from '@components/ui';
import { Toaster } from '@components/shared';

import { useAppTranslation } from '@hooks/shared';

/** The app's frame. Each page brings its own bar. */
export default function AppLayout() {
  const { t } = useAppTranslation('account');

  return (
    <>
      <Toaster />
      <a
        href="#main"
        className="bg-accent text-accent-fg focus-ring sr-only z-50 px-4 py-3 focus:not-sr-only focus:fixed focus:start-4 focus:top-4"
      >
        {t('skip')}
      </a>
      <Suspense
        fallback={
          <div className="flex h-dvh items-center justify-center">
            <Spinner size="lg" />
          </div>
        }
      >
        <Outlet />
      </Suspense>
      <ScrollRestoration />
    </>
  );
}
