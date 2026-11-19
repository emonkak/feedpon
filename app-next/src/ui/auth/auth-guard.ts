import { createComponent } from 'barebind';
import { Derived } from 'barebind/signal';
import type { AppStore } from '../../state/store.ts';
import { AuthPage } from './auth-page.ts';

export interface AuthGuardProps {
  children: unknown;
  store: AppStore;
}

export const AuthGuard = createComponent(function AuthGuard({
  children,
  store,
}: AuthGuardProps) {
  const isAuthenticated = this.use(
    new Derived(
      (credential) => credential !== null,
      [store.state$.get('credential')],
    ),
  );
  return isAuthenticated ? children : AuthPage({});
});
