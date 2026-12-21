'use client';

import { useForm, useFieldArray, useWatch } from 'react-hook-form';
import { useRouter } from 'next/navigation';
import { zodResolver } from '@hookform/resolvers/zod';
import { Plus, Trash2 } from 'lucide-react';
import { format, isValid } from 'date-fns';

import {
  Button,
  DateTimePicker,
  Input,
  Label,
  RadioGroup,
  RadioGroupItem,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Switch,
  Textarea,
  CollapsibleSection,
} from '@/components/ui';
import { Muted, P, Small } from '@/components/typography';

import {
  createPollSchema,
  type CreatePollFormValues,
} from '@/features/polls/schemas/poll.schema';

import {
  getCreatePollDefaultValues,
  getVisibilityDescription,
} from '@/features/polls/utils';
import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '@/redux';
import { createPoll } from '../../redux';
import { PollCreate } from '../../types';
import { toast } from 'sonner';
import { getErrorMsg } from '@/lib/generic';
import {
  PollChoices,
  PollPublicationStatus,
  PollVisibility,
} from '../../constants';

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

  const startDate = useWatch({
    control: form.control,
    name: 'startDate',
  });

  const endDate = useWatch({
    control: form.control,
    name: 'endDate',
  });

  const settings = useWatch({
    control: form.control,
    name: 'settings',
  });

  const errors = form.formState.errors;

  const onSubmit = async (data: CreatePollFormValues) => {
    if (!currentUser?.id) {
      return;
    }

    const newPoll: PollCreate = { ...data, ownerId: currentUser?.id || 'ABC' };

    try {
      await dispatch(createPoll(newPoll)).unwrap();
      toast.success('Poll created successfully.');
      router.push('/app');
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
            <Label htmlFor="title">
              Poll title <Small className="text-destructive">*</Small>
            </Label>

            <Input
              id="title"
              placeholder="e.g. Where should we go for our next team outing?"
              maxLength={150}
              aria-invalid={!!errors.title}
              aria-describedby={errors.title ? 'title-error' : 'title-hint'}
              {...form.register('title')}
            />

            {errors.title ? (
              <Muted id="title-error" role="alert" className="text-destructive">
                {errors.title.message}
              </Muted>
            ) : (
              <Muted id="title-hint" className="text-xs">
                Keep your question short and easy to understand.
              </Muted>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>

            <Textarea
              id="description"
              placeholder="Add more context to help people make an informed choice..."
              rows={3}
              maxLength={500}
              aria-invalid={!!errors.description}
              aria-describedby="description-hint"
              {...form.register('description')}
            />

            <Muted id="description-hint" className="text-xs">
              Optional. Maximum 500 characters.
            </Muted>

            {errors.description && (
              <Muted role="alert" className="text-destructive">
                {errors.description.message}
              </Muted>
            )}
          </div>

          <div className="space-y-3">
            <Label id="poll-type-label">Poll type</Label>

            <RadioGroup
              aria-labelledby="poll-type-label"
              className="grid gap-3 sm:grid-cols-2"
              value={pollType}
              onValueChange={(value) =>
                form.setValue('type', value as CreatePollFormValues['type'], {
                  shouldDirty: true,
                  shouldValidate: true,
                })
              }
            >
              {[
                {
                  value: PollChoices.SINGLE_CHOICE,
                  label: 'Single choice',
                  description: 'Participants can select one option.',
                },
                {
                  value: PollChoices.MULTIPLE_CHOICE,
                  label: 'Multiple choice',
                  description: 'Participants can select multiple options.',
                },
              ].map((item) => (
                <Label
                  key={item.value}
                  htmlFor={`poll-type-${item.value}`}
                  className={`flex cursor-pointer gap-3 rounded-lg border p-4 transition-colors ${
                    pollType === item.value
                      ? 'border-primary bg-primary/5'
                      : 'hover:bg-muted/50'
                  }`}
                >
                  <RadioGroupItem
                    id={`poll-type-${item.value}`}
                    value={item.value}
                    className="mt-1"
                  />

                  <div className="space-y-1">
                    <P className="text-sm leading-normal font-medium">
                      {item.label}
                    </P>
                    <Muted className="text-xs">{item.description}</Muted>
                  </div>
                </Label>
              ))}
            </RadioGroup>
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
          <Small className="bg-muted rounded-full px-2.5 py-1 text-xs">
            {fields.length}/10
          </Small>
        </div>

        <div className="space-y-3">
          {fields.map((field, index) => (
            <div key={field.id} className="flex items-start gap-2">
              <div className="flex-1 space-y-1">
                <Label htmlFor={`option-${index}`} className="sr-only">
                  Option {index + 1}
                </Label>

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
                  <Muted
                    id={`option-${index}-error`}
                    role="alert"
                    className="text-destructive text-xs"
                  >
                    {errors.options[index]?.text?.message}
                  </Muted>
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
          <Muted role="alert" className="text-destructive mt-2">
            {errors.options.message}
          </Muted>
        )}

        <Button
          type="button"
          variant="outline"
          className="mt-4"
          disabled={fields.length >= 10}
          onClick={() => append({ text: '', position: fields.length })}
        >
          <Plus className="size-4" />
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
            <Label htmlFor="visibility">Visibility</Label>

            <Select
              value={visibility}
              onValueChange={(value) => {
                if (value) {
                  form.setValue(
                    'visibility',
                    value as CreatePollFormValues['visibility'],
                    { shouldDirty: true, shouldValidate: true },
                  );
                }
              }}
            >
              <SelectTrigger id="visibility" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={PollVisibility.PUBLIC}>Public</SelectItem>
                <SelectItem value={PollVisibility.UNLISTED}>
                  Unlisted
                </SelectItem>
                <SelectItem value={PollVisibility.PRIVATE}>Private</SelectItem>
              </SelectContent>
            </Select>

            <Muted className="text-xs">
              {getVisibilityDescription(visibility)}
            </Muted>
          </div>

          <div className="space-y-2">
            <Label htmlFor="publicationStatus">Publication status</Label>

            <Select
              value={publicationStatus}
              onValueChange={(value) => {
                if (value) {
                  form.setValue(
                    'publicationStatus',
                    value as CreatePollFormValues['publicationStatus'],
                    { shouldDirty: true, shouldValidate: true },
                  );
                }
              }}
            >
              <SelectTrigger id="publicationStatus" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={PollPublicationStatus.DRAFT}>
                  Save as draft
                </SelectItem>
                <SelectItem value={PollPublicationStatus.PUBLISHED}>
                  Publish
                </SelectItem>
              </SelectContent>
            </Select>

            <Muted className="text-xs">
              {publicationStatus === PollPublicationStatus.DRAFT
                ? 'You can publish this poll later.'
                : 'This poll will be published when submitted.'}
            </Muted>
          </div>

          <div className="space-y-2">
            <Label htmlFor="startDate">
              Start date and time <Small className="text-destructive">*</Small>
            </Label>

            <DateTimePicker
              id="startDate"
              timeLabel="Start time"
              value={toValidDate(startDate)}
              onChange={(value) =>
                form.setValue(
                  'startDate',
                  value ? format(value, "yyyy-MM-dd'T'HH:mm") : '',
                  { shouldDirty: true, shouldValidate: true },
                )
              }
              aria-invalid={!!errors.startDate}
              aria-describedby={errors.startDate ? 'start-error' : undefined}
            />

            {errors.startDate && (
              <Muted id="start-error" role="alert" className="text-destructive">
                {errors.startDate.message}
              </Muted>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="endDate">
              End date and time <Small className="text-destructive">*</Small>
            </Label>

            <DateTimePicker
              id="endDate"
              timeLabel="End time"
              value={toValidDate(endDate)}
              onChange={(value) =>
                form.setValue(
                  'endDate',
                  value ? format(value, "yyyy-MM-dd'T'HH:mm") : '',
                  { shouldDirty: true, shouldValidate: true },
                )
              }
              aria-invalid={!!errors.endDate}
              aria-describedby={errors.endDate ? 'end-error' : undefined}
            />

            {errors.endDate && (
              <Muted id="end-error" role="alert" className="text-destructive">
                {errors.endDate.message}
              </Muted>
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

        {pollType === PollChoices.MULTIPLE_CHOICE && (
          <div className="mt-5 space-y-2">
            <Label htmlFor="maxSelections">Maximum selections</Label>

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

            <Muted className="text-xs">
              Maximum number of options a participant can select.
            </Muted>

            {errors.settings?.maxSelections && (
              <Muted role="alert" className="text-destructive">
                {errors.settings.maxSelections.message}
              </Muted>
            )}
          </div>
        )}
      </CollapsibleSection>

      {/* FORM ACTIONS */}
      <div className="bg-background-white fixed right-0 bottom-0 left-0 z-50 border-t p-4 backdrop-blur-md md:left-[256px]">
        <div className="mx-auto flex w-full justify-end gap-3">
          <Button type="button" variant="outline" onClick={() => form.reset()}>
            Reset form
          </Button>

          <Button type="submit" disabled={form.formState.isSubmitting}>
            <Plus className="size-4" />
            Create poll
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
        <Label htmlFor={id} className="cursor-pointer">
          {title}
        </Label>
        <Muted className="text-xs">{description}</Muted>
      </div>

      <Switch
        id={id}
        checked={checked}
        onCheckedChange={onChange}
        className="shrink-0"
      />
    </div>
  );
}

export default CreatePollForm;

function toValidDate(value: string | undefined): Date | undefined {
  if (!value) return undefined;

  const date = new Date(value);
  return isValid(date) ? date : undefined;
}
