import { useClerk, useUser } from '@clerk/react';
import { Link } from 'wouter';
import { ArrowUpRight } from 'lucide-react';
import type { ReactNode } from 'react';
import { InquiryForm } from '@/components/inquiry-form';

export function AccountShell({ children }: { children: ReactNode }) {
  const { user, isLoaded } = useUser();
  const { signOut } = useClerk();
  return <div className="account-page">
    <header className="account-topbar">
      <Link href="/" className="account-brand" aria-label="2Worlds Dispatch public home" data-testid="link-account-brand">
        <img className="account-brand-logo" src={`${import.meta.env.BASE_URL.replace(/\/$/, '')}/2worlds-logo-latest.png`} alt="2Worlds Dispatching" />
      </Link>
      <nav className="account-top-actions" aria-label="Account navigation">
        <span data-testid="text-account-nav-name">{isLoaded ? user?.firstName ?? user?.primaryEmailAddress?.emailAddress ?? 'Account' : 'Loading account'}</span>
        <Link href="/" data-testid="link-account-public-home">Public site <ArrowUpRight size={13} aria-hidden="true" /></Link>
        <button type="button" className="sign-out-button" onClick={() => signOut({ redirectUrl: import.meta.env.BASE_URL || '/' })} data-testid="button-sign-out">Sign out</button>
      </nav>
    </header>
    {children}
    <InquiryForm />
  </div>;
}
