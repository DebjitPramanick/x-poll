'use client';

import { useForm, useFieldArray, useWatch } from 'react-hook-form';
import { useRouter } from 'next/navigation';
import { zodResolver } from '@hookform/resolvers/zod';
import { Plus, Trash2 } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';

import {
  createPollSchema,
  type CreatePollFormValues,
} from '@/features/polls/schemas/poll.schema';

import {
  getCreatePollDefaultValues,
  getVisibilityDescription,
} from '@/features/polls/utils';
import { useState } from 'react';
import CollapsibleSection from '@/components/layout/collapsible-section';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '@/redux';
import { createPollAsync } from '../redux';
import { PollCreate } from '../types';
import { toast } from 'sonner';
import { getErrorMsg } from '@/lib/utils';

const CreatePollForm = () => {
  const currentUser = useSelector((state: RootState) => state.user.currentUser);
  const dispatch = useDispatch<AppDispatch>();
  const router = useRouter();

  const [openSections, setOpenSections] = useState({
    basic: true,
    options: false,
    schedule: false,
    settings: false,
  });

  const toggleSection = (section: keyof typeof openSections) => {
    setOpenSections((prev) => ({
      ...prev,
      [section]: !prev[section],
    }));
  };

  const form = useForm<CreatePollFormValues>({
    resolver: zodResolver(createPollSchema),
    defaultValues: getCreatePollDefaultValues(),
    mode: 'onBlur',
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: 'options',
  });

  const pollType = useWatch({
    control: form.control,
    name: 'type',
  });

  const visibility = useWatch({
    control: form.control,
    name: 'visibility',
  });

  const publicationStatus = useWatch({
    control: form.control,
    name: 'publicationStatus',
  });

  const settings = useWatch({
    control: form.control,
    name: 'settings',
  });

  const errors = form.formState.errors;

  const onSubmit = async (data: CreatePollFormValues) => {
    console.log('Create poll form data:', data);

    // if (!currentUser?.id) {
    //   return;
    // }

    const { options, ...rest } = data;

    const newPoll: PollCreate = { ...rest, ownerId: currentUser?.id || 'ABC' };

    try {
      await dispatch(createPollAsync(newPoll)).unwrap();
      toast.success('Poll created successfully.');
      router.push('/');
    } catch (error) {
      const message = getErrorMsg(error, 'Failed to create poll.');
      toast.error(message);
    }
  };

  const onInvalid = (errors: typeof form.formState.errors) => {
    setOpenSections((prev) => ({
      ...prev,
      basic:
        prev.basic || !!(errors.title || errors.description || errors.type),
      options: prev.options || !!errors.options,
      schedule:
        prev.schedule ||
        !!(
          errors.visibility ||
          errors.publicationStatus ||
          errors.startDate ||
          errors.endDate
        ),
      settings: prev.settings || !!errors.settings,
    }));
  };

  return (
    <form
      onSubmit={form.handleSubmit(onSubmit, onInvalid)}
      noValidate
      className="relative space-y-6 pb-10"
    >
      {/* BASIC INFORMATION */}
      <CollapsibleSection
        title="Basic information"
        description="Add your poll question and configure its type."
        open={openSections.basic}
        onToggle={() => toggleSection('basic')}
      >
        <div className="space-y-5">
          <div className="space-y-2">
            <label htmlFor="title" className="text-sm font-medium">
              Poll title <span className="text-destructive">*</span>
            </label>

            <Input
              id="title"
              placeholder="e.g. Where should we go for our next team outing?"
              maxLength={150}
              aria-invalid={!!errors.title}
              aria-describedby={errors.title ? 'title-error' : 'title-hint'}
              {...form.register('title')}
            />

            {errors.title ? (
              <p
                id="title-error"
                role="alert"
                className="text-destructive text-sm"
              >
                {errors.title.message}
              </p>
            ) : (
              <p id="title-hint" className="text-muted-foreground text-xs">
                Keep your question short and easy to understand.
              </p>
            )}
          </div>

          <div className="space-y-2">
            <label htmlFor="description" className="text-sm font-medium">
              Description
            </label>

            <Textarea
              id="description"
              placeholder="Add more context to help people make an informed choice..."
              rows={3}
              maxLength={500}
              aria-invalid={!!errors.description}
              aria-describedby="description-hint"
              {...form.register('description')}
            />

            <p id="description-hint" className="text-muted-foreground text-xs">
              Optional. Maximum 500 characters.
            </p>

            {errors.description && (
              <p role="alert" className="text-destructive text-sm">
                {errors.description.message}
              </p>
            )}
          </div>

          <div className="space-y-3">
            <label className="text-sm font-medium" id="poll-type-label">
              Poll type
            </label>

            <div
              role="radiogroup"
              aria-labelledby="poll-type-label"
              className="grid gap-3 sm:grid-cols-2"
            >
              {[
                {
                  value: 'single_choice',
                  label: 'Single choice',
                  description: 'Participants can select one option.',
                },
                {
                  value: 'multiple_choice',
                  label: 'Multiple choice',
                  description: 'Participants can select multiple options.',
                },
              ].map((item) => (
                <label
                  key={item.value}
                  className={`flex cursor-pointer gap-3 rounded-lg border p-4 transition-colors ${
                    pollType === item.value
                      ? 'border-primary bg-primary/5'
                      : 'hover:bg-muted/50'
                  }`}
                >
                  <input
                    type="radio"
                    value={item.value}
                    className="accent-primary mt-1"
                    {...form.register('type')}
                  />

                  <span className="space-y-1">
                    <span className="block text-sm font-medium">
                      {item.label}
                    </span>
                    <span className="text-muted-foreground block text-xs">
                      {item.description}
                    </span>
                  </span>
                </label>
              ))}
            </div>
          </div>
        </div>
      </CollapsibleSection>

      {/* POLL OPTIONS */}
      <CollapsibleSection
        title="Answer options"
        description="Add the choices participants can vote for."
        open={openSections.options}
        onToggle={() => toggleSection('options')}
      >
        <div className="mb-4 flex justify-end">
          <span className="bg-muted rounded-full px-2.5 py-1 text-xs font-medium">
            {fields.length}/10
          </span>
        </div>

        <div className="space-y-3">
          {fields.map((field, index) => (
            <div key={field.id} className="flex items-start gap-2">
              <div className="flex-1 space-y-1">
                <label htmlFor={`option-${index}`} className="sr-only">
                  Option {index + 1}
                </label>

                <Input
                  id={`option-${index}`}
                  placeholder={`Option ${index + 1}`}
                  aria-invalid={!!errors.options?.[index]?.text}
                  aria-describedby={
                    errors.options?.[index]?.text
                      ? `option-${index}-error`
                      : undefined
                  }
                  {...form.register(`options.${index}.text`)}
                />

                {errors.options?.[index]?.text && (
                  <p
                    id={`option-${index}-error`}
                    role="alert"
                    className="text-destructive text-xs"
                  >
                    {errors.options[index]?.text?.message}
                  </p>
                )}
              </div>

              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label={`Remove option ${index + 1}`}
                disabled={fields.length <= 2}
                onClick={() => remove(index)}
              >
                <Trash2 className="size-4" />
              </Button>
            </div>
          ))}
        </div>

        {errors.options?.message && (
          <p role="alert" className="text-destructive mt-2 text-sm">
            {errors.options.message}
          </p>
        )}

        <Button
          type="button"
          variant="outline"
          className="mt-4"
          disabled={fields.length >= 10}
          onClick={() => append({ text: '' })}
        >
          <Plus className="mr-2 size-4" />
          Add option
        </Button>
      </CollapsibleSection>

      {/* VISIBILITY AND SCHEDULE */}
      <CollapsibleSection
        title="Visibility and schedule"
        description="Decide who can access your poll and when it runs."
        open={openSections.schedule}
        onToggle={() => toggleSection('schedule')}
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="space-y-2">
            <label htmlFor="visibility" className="text-sm font-medium">
              Visibility
            </label>

            <select
              id="visibility"
              className="border-input bg-background focus-visible:ring-ring h-10 w-full rounded-md border px-3 text-sm outline-none focus-visible:ring-2"
              {...form.register('visibility')}
            >
              <option value="public">Public</option>
              <option value="unlisted">Unlisted</option>
              <option value="private">Private</option>
            </select>

            <p className="text-muted-foreground text-xs">
              {getVisibilityDescription(visibility)}
            </p>
          </div>

          <div className="space-y-2">
            <label htmlFor="publicationStatus" className="text-sm font-medium">
              Publication status
            </label>

            <select
              id="publicationStatus"
              className="border-input bg-background focus-visible:ring-ring h-10 w-full rounded-md border px-3 text-sm outline-none focus-visible:ring-2"
              {...form.register('publicationStatus')}
            >
              <option value="draft">Save as draft</option>
              <option value="published">Publish</option>
            </select>

            <p className="text-muted-foreground text-xs">
              {publicationStatus === 'draft'
                ? 'You can publish this poll later.'
                : 'This poll will be published when submitted.'}
            </p>
          </div>

          <div className="space-y-2">
            <label htmlFor="startDate" className="text-sm font-medium">
              Start date and time <span className="text-destructive">*</span>
            </label>

            <Input
              id="startDate"
              type="datetime-local"
              aria-invalid={!!errors.startDate}
              aria-describedby={errors.startDate ? 'start-error' : undefined}
              {...form.register('startDate')}
            />

            {errors.startDate && (
              <p
                id="start-error"
                role="alert"
                className="text-destructive text-sm"
              >
                {errors.startDate.message}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <label htmlFor="endDate" className="text-sm font-medium">
              End date and time <span className="text-destructive">*</span>
            </label>

            <Input
              id="endDate"
              type="datetime-local"
              aria-invalid={!!errors.endDate}
              aria-describedby={errors.endDate ? 'end-error' : undefined}
              {...form.register('endDate')}
            />

            {errors.endDate && (
              <p
                id="end-error"
                role="alert"
                className="text-destructive text-sm"
              >
                {errors.endDate.message}
              </p>
            )}
          </div>
        </div>
      </CollapsibleSection>

      {/* POLL SETTINGS */}
      <CollapsibleSection
        title="Poll settings"
        description="Configure voting and result preferences."
        open={openSections.settings}
        onToggle={() => toggleSection('settings')}
      >
        <div className="divide-y">
          <SettingSwitch
            id="allowVoteChange"
            title="Allow vote changes"
            description="Participants can change their vote after submitting."
            checked={settings.allowVoteChange}
            onChange={(checked) =>
              form.setValue('settings.allowVoteChange', checked, {
                shouldDirty: true,
              })
            }
          />

          <SettingSwitch
            id="showResultsBeforeEnd"
            title="Show results before the poll ends"
            description="Participants can see the current results while voting is open."
            checked={settings.showResultsBeforeEnd}
            onChange={(checked) =>
              form.setValue('settings.showResultsBeforeEnd', checked, {
                shouldDirty: true,
              })
            }
          />

          <SettingSwitch
            id="showVoterIdentity"
            title="Show voter identity"
            description="Allow voter identities to be visible in poll results."
            checked={settings.showVoterIdentity}
            onChange={(checked) =>
              form.setValue('settings.showVoterIdentity', checked, {
                shouldDirty: true,
              })
            }
          />

          <SettingSwitch
            id="requireAuthentication"
            title="Require authentication"
            description="Require participants to authenticate before voting."
            checked={settings.requireAuthentication}
            onChange={(checked) =>
              form.setValue('settings.requireAuthentication', checked, {
                shouldDirty: true,
              })
            }
          />
        </div>

        {pollType === 'multiple_choice' && (
          <div className="mt-5 space-y-2">
            <label htmlFor="maxSelections" className="text-sm font-medium">
              Maximum selections
            </label>

            <Input
              id="maxSelections"
              type="number"
              min={1}
              max={fields.length}
              className="max-w-40"
              aria-invalid={!!errors.settings?.maxSelections}
              {...form.register('settings.maxSelections', {
                valueAsNumber: true,
              })}
            />

            <p className="text-muted-foreground text-xs">
              Maximum number of options a participant can select.
            </p>

            {errors.settings?.maxSelections && (
              <p role="alert" className="text-destructive text-sm">
                {errors.settings.maxSelections.message}
              </p>
            )}
          </div>
        )}
      </CollapsibleSection>

      {/* FORM ACTIONS */}
      <div className="bg-background/95 fixed right-0 bottom-0 left-0 z-50 border-t p-4 backdrop-blur-md md:left-[256px]">
        <div className="mx-auto flex w-full justify-end gap-3">
          <Button type="button" variant="outline" onClick={() => form.reset()}>
            Reset form
          </Button>

          <Button type="submit" disabled={form.formState.isSubmitting}>
            Create poll
            <Plus className="ml-2 size-4" />
          </Button>
        </div>
      </div>
    </form>
  );
};

type SettingSwitchProps = {
  id: string;
  title: string;
  description: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
};

function SettingSwitch({
  id,
  title,
  description,
  checked,
  onChange,
}: SettingSwitchProps) {
  return (
    <div className="flex items-center justify-between gap-4 py-4">
      <div className="space-y-1">
        <label htmlFor={id} className="cursor-pointer text-sm font-medium">
          {title}
        </label>
        <p className="text-muted-foreground text-xs">{description}</p>
      </div>

      <input
        id={id}
        type="checkbox"
        role="switch"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="accent-primary focus-visible:ring-ring size-4 shrink-0 cursor-pointer focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
      />
    </div>
  );
}

export default CreatePollForm;
