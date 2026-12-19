'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { LoaderCircle, ShieldCheck, UserRound, Vote } from 'lucide-react';
import { useDispatch } from 'react-redux';
import { toast } from 'sonner';
import type { AppDispatch } from '@/redux';
import { getErrorMsg } from '@/lib/utils';
import { H1, H3, Muted, P, Small } from '@/components/typography';
import { Button } from '@/components/ui';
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

          <H1 className="text-3xl font-bold lg:text-3xl">
            Welcome to X-Poll
          </H1>

          <Muted className="mt-2">
            Choose a demo account to continue.
          </Muted>
        </div>

        <div className="bg-card rounded-2xl border p-5 shadow-sm sm:p-6">
          <div className="mb-5">
            <H3 className="text-base">Sign in to your account</H3>
            <Muted className="mt-1">
              Select one of the preset roles below.
            </Muted>
          </div>

          <div className="space-y-3">
            {PRESET_USERS.map((user) => {
              const config = ROLE_CONFIG[user.role];
              const Icon = config.icon;

              return (
                <Button
                  key={user.id}
                  type="button"
                  onClick={() => handleLogin(user)}
                  disabled={submittingUserId !== null}
                  aria-busy={submittingUserId === user.id}
                  variant="outline"
                  className="group h-auto w-full justify-start gap-4 rounded-xl p-4 text-left whitespace-normal transition-all duration-200 hover:border-primary/50 hover:bg-muted/50 disabled:opacity-60"
                >
                  <div className="bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground flex size-11 shrink-0 items-center justify-center rounded-xl transition-colors">
                    <Icon className="size-5" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <P className="text-sm font-semibold">{user.name}</P>

                    <Muted className="text-xs">
                      {config.label}
                    </Muted>

                    <Muted className="mt-1 text-xs">
                      {config.description}
                    </Muted>
                  </div>

                  {submittingUserId === user.id ? (
                    <Small className="text-primary flex items-center gap-2 font-normal">
                      <LoaderCircle className="size-4 animate-spin" />
                      Signing in
                    </Small>
                  ) : (
                    <Small className="text-muted-foreground font-normal transition-transform group-hover:translate-x-1">
                      →
                    </Small>
                  )}
                </Button>
              );
            })}
          </div>

          <Muted className="mt-5 text-center text-xs">
            Demo environment · No password required
          </Muted>
        </div>
      </div>
    </main>
  );
}
