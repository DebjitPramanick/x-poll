'use client';

import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  ArrowRight,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  UserRound,
} from 'lucide-react';
import { useForm } from 'react-hook-form';
import { H1, Muted, P } from '@/components/typography';
import { Button, Input, Label } from '@/components/ui';
import { loginSchema, type LoginFormValues } from '../schemas/login-schema';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '@/redux';
import { logIn } from '../redux';
import { UserLogIn } from '../types';
import { useRouter } from 'next/navigation';
import { getErrorMsg } from '@/lib/utils';
import { toast } from 'sonner';
import { HTTPError } from '@/lib/errors';

export function LoginForm() {
  const dispatch = useDispatch<AppDispatch>();
  const isLogInPending = useSelector(
    (state: RootState) => state.user.isActionInProgress,
  );

  const [showPassword, setShowPassword] = useState(false);

  const router = useRouter();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({ resolver: zodResolver(loginSchema) });

  const handleLogin = async (values: LoginFormValues) => {
    const payload: UserLogIn = {
      email: values.email,
      password: values.password,
    };
    try {
      await dispatch(logIn(payload)).unwrap();
      router.replace('/app');
    } catch (error) {
      toast.error(
        getErrorMsg(error as HTTPError, 'Unable to log in. Please try again.'),
      );
    }
  };

  return (
    <main className="bg-background text-foreground relative flex min-h-dvh items-center justify-center overflow-hidden px-4 py-12">
      <div
        aria-hidden="true"
        className="bg-coral-subtle/80 pointer-events-none absolute -top-64 -left-56 size-[34rem] rounded-full"
      />
      <div
        aria-hidden="true"
        className="bg-muted/80 pointer-events-none absolute -right-72 bottom-[-22rem] size-[46rem] rounded-full"
      />

      <div className="relative z-10 w-full max-w-lg">
        <header className="mb-7 text-center">
          <div className="mb-8 text-4xl font-bold tracking-tight">
            <span className="text-coral">X</span>-Poll
          </div>
          <H1 className="text-4xl font-bold tracking-tight sm:text-5xl">
            Welcome back
          </H1>
          <Muted className="mt-3 text-lg">Sign in to continue to X-Poll</Muted>
        </header>

        <form
          onSubmit={handleSubmit(handleLogin)}
          noValidate
          className="border-border/70 bg-card/90 rounded-2xl border p-6 shadow-xl shadow-slate-200/40 backdrop-blur sm:p-8"
        >
          <div className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-base">
                Email address
              </Label>
              <div className="relative">
                <Mail
                  aria-hidden="true"
                  className="text-muted-foreground absolute top-1/2 left-4 size-5 -translate-y-1/2"
                />
                <Input
                  id="email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? 'email-error' : undefined}
                  {...register('email')}
                  className="h-12 rounded-md pl-12 text-base"
                />
              </div>
              {errors.email && (
                <P
                  id="email-error"
                  role="alert"
                  className="text-destructive text-sm"
                >
                  {errors.email.message}
                </P>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="password" className="text-base">
                Password
              </Label>
              <div className="relative">
                <LockKeyhole
                  aria-hidden="true"
                  className="text-muted-foreground absolute top-1/2 left-4 size-5 -translate-y-1/2"
                />
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  aria-invalid={Boolean(errors.password)}
                  aria-describedby={
                    errors.password ? 'password-error' : undefined
                  }
                  {...register('password')}
                  className="h-12 rounded-md pr-12 pl-12 text-base"
                />
                <Button
                  type="button"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  onClick={() => setShowPassword((visible) => !visible)}
                  variant="ghost"
                  size="icon-sm"
                  className="text-muted-foreground hover:text-foreground absolute top-1/2 right-2 -translate-y-1/2"
                >
                  {showPassword ? (
                    <Eye className="size-5" />
                  ) : (
                    <EyeOff className="size-5" />
                  )}
                </Button>
              </div>
              {errors.password && (
                <P
                  id="password-error"
                  role="alert"
                  className="text-destructive text-sm"
                >
                  {errors.password.message}
                </P>
              )}
              {/* <div className="text-right">
                <Button
                  type="button"
                  variant="link"
                  className="text-coral hover:text-coral/80 h-auto p-0 text-sm"
                >
                  Forgot password?
                </Button>
              </div> */}
            </div>

            <Button
              type="submit"
              loading={isLogInPending}
              className="bg-coral hover:bg-coral/90 h-12 w-full gap-2 rounded-md text-base text-white"
            >
              {isLogInPending ? 'Signing in...' : 'Sign In'}
              {!isLogInPending && <ArrowRight className="size-5" />}
            </Button>

            <div className="text-muted-foreground flex items-center gap-4 text-sm">
              <span className="bg-border h-px flex-1" />
              or
              <span className="bg-border h-px flex-1" />
            </div>

            <Button
              type="button"
              variant="outline"
              className="h-12 w-full gap-3 rounded-md text-base"
            >
              <UserRound className="size-5" /> Create an Account
            </Button>
          </div>
        </form>

        <footer className="text-muted-foreground mt-10 flex items-center justify-center gap-4 text-sm">
          <span className="bg-border h-px w-16" />
          Poll. Share. Discover.
          <span className="bg-border h-px w-16" />
        </footer>
      </div>
    </main>
  );
}
