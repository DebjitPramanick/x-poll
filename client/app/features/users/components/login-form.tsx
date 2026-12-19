'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { LoaderCircle, ShieldCheck, UserRound, Vote } from 'lucide-react';
import { useDispatch } from 'react-redux';
import { toast } from 'sonner';
import type { AppDispatch } from '@/redux';
import { getErrorMsg } from '@/lib/utils';
import { logIn, signUp } from '../redux';
import { PRESET_USERS, UserRole } from '../constants';
import { UserLogIn, UserSignUp } from '../types';

const ROLE_CONFIG: Record<
  UserRole,
  {
    description: string;
    icon: typeof UserRound;
    label: string;
  }
> = {
  CREATOR: {
    label: 'Poll Creator',
    description: 'Create and manage your own polls.',
    icon: Vote,
  },
  VIEWER: {
    label: 'Voter',
    description: 'Explore polls and cast your votes.',
    icon: UserRound,
  },
  ADMIN: {
    label: 'Administrator',
    description: 'Access and manage the entire platform.',
    icon: ShieldCheck,
  },
};

export function LoginForm() {
  const router = useRouter();
  const dispatch = useDispatch<AppDispatch>();
  const [submittingUserId, setSubmittingUserId] = useState<string | null>(null);

  const handleLogin = async (user: (typeof PRESET_USERS)[number]) => {
    setSubmittingUserId(user.id);

    const payload: UserLogIn = {
      name: user.name,
      email: user.email,
    };

    try {
      await dispatch(logIn(payload)).unwrap();
      router.replace('/app');
    } catch (error) {
      const msg = getErrorMsg(error, 'Unable to log in. Please try again.');
      if (msg.toLowerCase().includes('not be found')) {
        const signUpPayload: UserSignUp = {
          ...payload,
          role: user.role,
        };

        await dispatch(signUp(signUpPayload)).unwrap();
      } else {
        toast.error(getErrorMsg(error, 'Unable to log in. Please try again.'));
      }
    } finally {
      setSubmittingUserId(null);
    }
  };

  return (
    <main className="bg-muted/30 flex min-h-dvh items-center justify-center px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <div className="bg-primary text-primary-foreground mx-auto mb-4 flex size-12 items-center justify-center rounded-2xl">
            <Vote className="size-6" />
          </div>

          <h1 className="text-3xl font-bold tracking-tight">
            Welcome to X-Poll
          </h1>

          <p className="text-muted-foreground mt-2 text-sm">
            Choose a demo account to continue.
          </p>
        </div>

        <div className="bg-card rounded-2xl border p-5 shadow-sm sm:p-6">
          <div className="mb-5">
            <h2 className="font-semibold">Sign in to your account</h2>
            <p className="text-muted-foreground mt-1 text-sm">
              Select one of the preset roles below.
            </p>
          </div>

          <div className="space-y-3">
            {PRESET_USERS.map((user) => {
              const config = ROLE_CONFIG[user.role];
              const Icon = config.icon;

              return (
                <button
                  key={user.id}
                  type="button"
                  onClick={() => handleLogin(user)}
                  disabled={submittingUserId !== null}
                  aria-busy={submittingUserId === user.id}
                  className="group hover:border-primary/50 hover:bg-muted/50 focus-visible:ring-primary flex w-full items-center gap-4 rounded-xl border p-4 text-left transition-all duration-200 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <div className="bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground flex size-11 shrink-0 items-center justify-center rounded-xl transition-colors">
                    <Icon className="size-5" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold">{user.name}</p>

                    <p className="text-muted-foreground text-xs">
                      {config.label}
                    </p>

                    <p className="text-muted-foreground mt-1 text-xs">
                      {config.description}
                    </p>
                  </div>

                  {submittingUserId === user.id ? (
                    <span className="text-primary flex items-center gap-2 text-sm">
                      <LoaderCircle className="size-4 animate-spin" />
                      Signing in
                    </span>
                  ) : (
                    <span className="text-muted-foreground text-sm transition-transform group-hover:translate-x-1">
                      →
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <p className="text-muted-foreground mt-5 text-center text-xs">
            Demo environment · No password required
          </p>
        </div>
      </div>
    </main>
  );
}
