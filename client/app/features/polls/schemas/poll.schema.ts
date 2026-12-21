import { z } from 'zod';
import {
  PollChoices,
  PollLifecycleStatus,
  PollPublicationStatus,
  PollStatus,
  PollVisibility,
} from '../constants';

export const pollChoiceSchema = z.enum(PollChoices);
export const pollVisibilitySchema = z.enum(PollVisibility);
export const pollPublicationStatusSchema = z.enum(PollPublicationStatus);
export const pollStatusSchema = z.enum(PollStatus);
export const pollLifecycleStatusSchema = z.enum(PollLifecycleStatus);

export const pollSettingsSchema = z.object({
  allowMultipleSelections: z.boolean(),
  maxSelections: z.number().int().min(1).optional(),
  allowVoteChange: z.boolean(),
  showResultsBeforeEnd: z.boolean(),
  showVoterIdentity: z.boolean(),
  requireAuthentication: z.boolean(),
});

export const pollOptionSchema = z.object({
  id: z.string().min(1),
  pollId: z.string().min(1),
  text: z.string().trim().min(1, 'Option cannot be empty'),
  position: z.number().int().gte(0, 'Should not be less than 0.'),
  createdAt: z.string().min(1),
  updatedAt: z.string().min(1),
});

export const createPollOptionSchema = pollOptionSchema.pick({
  text: true,
  position: true,
});

export const pollVoteSchema = z.object({
  id: z.string().min(1),
  pollId: z.string().min(1),
  voterId: z.string().optional(),
  voterKey: z.string().min(1),
  createdAt: z.string().min(1),
  updatedAt: z.string().min(1),
});

export const pollVoteSelectionSchema = z.object({
  id: z.string().min(1),
  voteId: z.string().min(1),
  optionId: z.string().min(1),
  createdAt: z.string().min(1),
});

export const pollSchema = z.object({
  id: z.string().min(1),
  title: z.string().trim().min(5).max(150),
  description: z.string().max(500).optional(),
  ownerId: z.string().min(1),
  type: pollChoiceSchema,
  visibility: pollVisibilitySchema,
  publicationStatus: pollPublicationStatusSchema,
  startDate: z.string().min(1),
  endDate: z.string().min(1),
  settings: pollSettingsSchema,
  createdAt: z.string().min(1),
  updatedAt: z.string().optional(),
  deletedAt: z.string().optional(),
});

export const createPollSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(5, 'Title must contain at least 5 characters')
      .max(150, 'Title cannot exceed 150 characters'),

    description: z
      .string()
      .trim()
      .max(500, 'Description cannot exceed 500 characters'),

    type: pollChoiceSchema,

    options: z
      .array(createPollOptionSchema)
      .min(2, 'Add at least 2 options')
      .max(10, 'You can add up to 10 options'),

    visibility: pollVisibilitySchema,

    publicationStatus: z.enum({
      DRAFT: PollPublicationStatus.DRAFT,
      PUBLISHED: PollPublicationStatus.PUBLISHED,
    }),

    startDate: z.string().min(1, 'Start date is required'),

    endDate: z.string().min(1, 'End date is required'),

    settings: pollSettingsSchema,
  })
  .superRefine((data, ctx) => {
    const normalizedOptions = data.options.map((option) =>
      option.text.trim().toLowerCase(),
    );

    if (new Set(normalizedOptions).size !== normalizedOptions.length) {
      ctx.addIssue({
        code: 'custom',
        message: 'Options must be unique',
        path: ['options'],
      });
    }

    const start = new Date(data.startDate).getTime();
    const end = new Date(data.endDate).getTime();

    if (!Number.isFinite(start)) {
      ctx.addIssue({
        code: 'custom',
        message: 'Enter a valid start date',
        path: ['startDate'],
      });
    }

    if (!Number.isFinite(end)) {
      ctx.addIssue({
        code: 'custom',
        message: 'Enter a valid end date',
        path: ['endDate'],
      });
    } else if (Number.isFinite(start) && end <= start) {
      ctx.addIssue({
        code: 'custom',
        message: 'End date must be after the start date',
        path: ['endDate'],
      });
    }

    if (
      data.type === 'single_choice' &&
      data.settings.allowMultipleSelections
    ) {
      ctx.addIssue({
        code: 'custom',
        message: 'Single-choice polls cannot allow multiple selections',
        path: ['settings', 'allowMultipleSelections'],
      });
    }

    if (data.type === 'multiple_choice') {
      const max = data.settings.maxSelections;

      if (!max || max < 1 || max > data.options.length) {
        ctx.addIssue({
          code: 'custom',
          message:
            'Maximum selections must be between 1 and the number of options',
          path: ['settings', 'maxSelections'],
        });
      }
    }
  });

export type CreatePollFormValues = z.infer<typeof createPollSchema>;
export type PollSettingsValues = z.infer<typeof pollSettingsSchema>;
export type PollOptionValues = z.infer<typeof pollOptionSchema>;
export type PollVoteValues = z.infer<typeof pollVoteSchema>;
export type PollVoteSelectionValues = z.infer<typeof pollVoteSelectionSchema>;
export type PollValues = z.infer<typeof pollSchema>;
