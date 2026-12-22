'use client';

import { useEffect, useState } from 'react';
import {
  Check,
  CheckCircle2,
  ChevronsUpDown,
  FileJson,
  FileUp,
  Search,
  TriangleAlert,
  X,
} from 'lucide-react';

import { SeedCard } from './seed-card';
import { z } from 'zod';
import {
  createPollSchema,
  type CreatePollFormValues,
} from '@/features/polls/schemas/poll.schema';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Spinner } from '@/components/ui/spinner';
import { Muted, P, Small } from '@/components/typography';
import type { User } from '@/features/users';
import { userService } from '@/features/users';
import { toast } from 'sonner';
import { debounce, getErrorMsg } from '@/lib/generic';
import { adminService } from '../services';

const pollSeedListSchema = z
  .array(createPollSchema)
  .min(1, 'The JSON file must contain at least one poll')
  .max(10, 'You can seed a maximum of 10 polls at a time');

export function PollSeedCard() {
  const [userId, setUserId] = useState('');
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [userQuery, setUserQuery] = useState('');
  const [userResults, setUserResults] = useState<User[]>([]);
  const [isSearchingUsers, setIsSearchingUsers] = useState(false);
  const [isUserSelectOpen, setIsUserSelectOpen] = useState(false);
  const [fileName, setFileName] = useState('');
  const [polls, setPolls] = useState<CreatePollFormValues[]>([]);
  const [errors, setErrors] = useState<string[]>([]);
  const [isValid, setIsValid] = useState(false);

  async function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    setPolls([]);
    setErrors([]);
    setFileName('');
    setIsValid(false);

    if (!file) return;

    if (!file.name.toLowerCase().endsWith('.json')) {
      setErrors(['Please upload a valid .json file.']);
      event.target.value = '';
      return;
    }

    try {
      const content = await file.text();
      const json: unknown = JSON.parse(content);

      const result = pollSeedListSchema.safeParse(json);

      if (!result.success) {
        setErrors(
          result.error.issues.map((issue) => {
            const path = issue.path.length ? `${issue.path.join('.')}: ` : '';

            return `${path}${issue.message}`;
          }),
        );
        return;
      }

      setFileName(file.name);
      setPolls(result.data);
      setIsValid(true);
    } catch {
      setErrors(['The uploaded file contains invalid JSON.']);
    }
  }

  function handleUserQueryChange(query: string) {
    setUserQuery(query);

    if (!query.trim()) {
      setUserResults([]);
      setIsSearchingUsers(false);
      return;
    }

    setIsSearchingUsers(true);
  }

  function handleUserSelect(user: User) {
    setUserId(user.id);
    setSelectedUser(user);
    setUserQuery('');
    setUserResults([]);
    setIsSearchingUsers(false);
    setIsUserSelectOpen(false);
  }

  function handleClearFile() {
    setFileName('');
    setPolls([]);
    setErrors([]);
    setIsValid(false);
  }

  async function handleCreateSeedPolls() {
    if (!isValid || !userId) return;

    const payload = {
      userId,
      seedPolls: polls,
    };

    try {
      await adminService.createSeedPolls(payload);
      handleClearFile();
    } catch (error) {
      toast.error(
        getErrorMsg(error, 'Failed to seed polls. Please try again.'),
      );
    }
  }

  useEffect(() => {
    const query = userQuery.trim();
    if (!isUserSelectOpen || !query) return;

    let isCurrentSearch = true;
    const debouncedSearch = debounce(() => {
      void userService
        .searchUsers(query)
        .then((results) => {
          if (!isCurrentSearch) return;
          setUserResults(results);
          if (results.length === 0) toast.info('No users found.');
        })
        .catch((error: unknown) => {
          if (!isCurrentSearch) return;
          setUserResults([]);
          toast.error(
            getErrorMsg(error, 'Error occurred when searching for users.'),
          );
        })
        .finally(() => {
          if (isCurrentSearch) setIsSearchingUsers(false);
        });
    }, 300);

    debouncedSearch();
    return () => {
      isCurrentSearch = false;
      debouncedSearch.cancel();
    };
  }, [isUserSelectOpen, userQuery]);

  return (
    <SeedCard
      title="Seed Polls"
      description="Generate polls for a selected user using a JSON file."
    >
      {/* Target user */}
      <div className="space-y-2">
        <Label htmlFor="target-user">Target user</Label>

        <Popover open={isUserSelectOpen} onOpenChange={setIsUserSelectOpen}>
          <PopoverTrigger
            render={
              <Button
                id="target-user"
                type="button"
                variant="outline"
                aria-expanded={isUserSelectOpen}
                className="w-full justify-between font-normal"
              />
            }
          >
            <span className="truncate">
              {selectedUser
                ? `${selectedUser.name} (${selectedUser.email})`
                : 'Search and select a user'}
            </span>
            <ChevronsUpDown className="text-muted-foreground size-4 shrink-0" />
          </PopoverTrigger>
          <PopoverContent align="start" className="w-(--anchor-width) p-2">
            <div className="relative">
              <Search className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2" />
              <Input
                autoFocus
                value={userQuery}
                onChange={(event) => handleUserQueryChange(event.target.value)}
                placeholder="Search by name or email"
                aria-label="Search users by name or email"
                className="pl-9"
              />
            </div>

            <div
              className="mt-2 max-h-60 overflow-y-auto"
              role="listbox"
              aria-label="Users"
            >
              {isSearchingUsers ? (
                <Spinner
                  size="sm"
                  label="Searching users..."
                  className="justify-center py-4"
                />
              ) : userQuery.trim() && userResults.length === 0 ? (
                <Muted className="py-4 text-center">No users found.</Muted>
              ) : userResults.length ? (
                userResults.map((user) => (
                  <Button
                    key={user.id}
                    type="button"
                    variant="ghost"
                    role="option"
                    aria-selected={user.id === userId}
                    onClick={() => handleUserSelect(user)}
                    className="h-auto w-full justify-between gap-3 rounded-sm px-3 py-2 text-left whitespace-normal"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <P className="truncate text-sm leading-5 font-medium">
                          {user.name}
                        </P>
                        <Badge variant="outline" className="capitalize">
                          {user.role}
                        </Badge>
                      </div>
                      <Small className="text-muted-foreground block truncate text-xs">
                        {user.email}
                      </Small>
                    </div>
                    {user.id === userId && (
                      <Check className="size-4 shrink-0" />
                    )}
                  </Button>
                ))
              ) : (
                <Muted className="py-4 text-center">
                  Enter a name or email to search.
                </Muted>
              )}
            </div>
          </PopoverContent>
        </Popover>

        <Muted className="text-xs">
          All polls in the uploaded file will belong to this user.
        </Muted>
      </div>

      {/* JSON upload */}
      <div className="space-y-2">
        <Label htmlFor="poll-json">Poll JSON file</Label>

        <div className="rounded-lg border border-dashed p-5">
          <div className="flex flex-col items-center gap-2 text-center">
            <div className="bg-muted rounded-full p-3">
              <FileUp className="text-muted-foreground size-5" />
            </div>

            <P className="text-sm leading-normal font-medium">
              Upload a JSON file
            </P>

            <Muted className="text-xs">Maximum 10 polls per upload</Muted>

            <Input
              id="poll-json"
              type="file"
              accept=".json,application/json"
              onChange={handleFileChange}
              className="mt-2 max-w-xs cursor-pointer"
            />
          </div>
        </div>
      </div>

      {/* Selected file */}
      {fileName && (
        <div className="bg-muted/20 flex items-center justify-between rounded-lg border p-3">
          <div className="flex min-w-0 items-center gap-3">
            <FileJson className="text-primary size-5 shrink-0" />

            <div className="min-w-0">
              <P className="truncate text-sm leading-normal font-medium">
                {fileName}
              </P>
              <Muted className="text-xs">{polls.length} polls detected</Muted>
            </div>
          </div>

          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={handleClearFile}
            aria-label="Remove uploaded file"
          >
            <X className="size-4" />
          </Button>
        </div>
      )}

      {/* Validation errors */}
      {errors.length > 0 && (
        <div className="border-destructive/30 bg-destructive/5 space-y-2 rounded-lg border p-3">
          <P className="text-destructive flex items-center gap-2 text-sm leading-normal font-medium">
            <TriangleAlert className="size-4" />
            JSON validation failed
          </P>

          <ul className="text-muted-foreground list-inside list-disc space-y-1 text-sm">
            {errors.map((error, index) => (
              <li key={`${index}-${error}`}>{error}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Validation success */}
      {isValid && (
        <div className="space-y-3 rounded-lg border border-emerald-200 bg-emerald-50/50 p-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-medium text-emerald-700">
              <CheckCircle2 className="size-4" />
              JSON validated successfully
            </div>

            <Badge
              variant="outline"
              className="border-emerald-200 text-emerald-700"
            >
              {polls.length}/10 polls
            </Badge>
          </div>

          <div className="space-y-2">
            {polls.map((poll, index) => (
              <div
                key={`${poll.title}-${index}`}
                className="bg-background rounded-md border p-3"
              >
                <P className="text-sm leading-normal font-medium">
                  {index + 1}. {poll.title}
                </P>

                <Muted className="mt-1 text-xs">
                  {poll.type === 'single_choice'
                    ? 'Single choice'
                    : 'Multiple choice'}
                  {' · '}
                  {poll.options.length} options
                </Muted>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="flex justify-end border-t pt-4">
        <Button
          type="button"
          disabled={!isValid || !userId}
          onClick={handleCreateSeedPolls}
        >
          Create Seed Polls
        </Button>
      </div>
    </SeedCard>
  );
}
