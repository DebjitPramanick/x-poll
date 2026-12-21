import type {
  CombinedPollDetails,
  Poll,
  PollCreate,
  PollOption,
  PollVote,
  PollVoteSelection,
  SubmitVotePayload,
} from '../types';
import type { PollRepository } from '../repositories';
import { getPollStatus } from '../utils';

export class PollService {
  constructor(private readonly repository: PollRepository) {}

  async getAllPolls(): Promise<Poll[]> {
    return this.repository.getAll();
  }

  async getActivePolls(): Promise<Poll[]> {
    return this.repository.getActivePolls();
  }

  async getPollById(id: string): Promise<Poll | null> {
    return this.repository.getById(id);
  }

  async getPollOptions(id: string): Promise<PollOption[] | null> {
    return this.repository.getOptions(id);
  }

  async getPollDetails(pollId: string): Promise<CombinedPollDetails> {
    const promises = [
      this.getPollById(pollId),
      this.getPollOptions(pollId),
      this.getPollVotes(pollId),
    ] as const;

    const [poll, pollOptions, pollVotes] = await Promise.all(promises);

    const { votes, selections, submittedVote } = pollVotes;

    if (!poll) {
      throw new Error('Poll not found.');
    }

    if (!pollOptions) {
      throw new Error('Poll options not found.');
    }

    return {
      poll,
      options: pollOptions,
      votes,
      voteSelections: selections,
      submittedVote,
    };
  }

  async getPollVotes(
    pollId: string,
    voterId?: string,
  ): Promise<{
    votes: PollVote[];
    selections: PollVoteSelection[];
    submittedVote?: PollVote;
  }> {
    return this.repository.getVotes(pollId, voterId);
  }

  async submitVote(payload: SubmitVotePayload): Promise<PollVote> {
    const { pollId, optionIds } = payload;
    const poll = await this.repository.getById(pollId);

    if (!poll) {
      throw new Error('Poll not found.');
    }

    if (getPollStatus(poll) !== 'active') {
      throw new Error('This poll is not currently accepting votes.');
    }

    if (
      optionIds.length === 0 ||
      new Set(optionIds).size !== optionIds.length
    ) {
      throw new Error('Select one or more valid options to vote.');
    }

    if (poll.type === 'single_choice' && optionIds.length !== 1) {
      throw new Error('Select exactly one option for this poll.');
    }

    if (
      poll.type === 'multiple_choice' &&
      poll.settings.maxSelections &&
      optionIds.length > poll.settings.maxSelections
    ) {
      throw new Error(
        `You can select up to ${poll.settings.maxSelections} options.`,
      );
    }

    const options = (await this.repository.getOptions(pollId)) ?? [];
    const validOptionIds = new Set(options.map((option) => option.id));

    if (optionIds.some((optionId) => !validOptionIds.has(optionId))) {
      throw new Error('One or more selected options are invalid.');
    }

    try {
      const vote = await this.repository.submitVote(payload);

      if (!vote) {
        throw new Error('Your vote could not be saved. Please try again.');
      }

      return vote;
    } catch (error) {
      if (error instanceof Error && error.name === 'ConstraintError') {
        throw new Error('You have already voted in this poll.');
      }

      throw error;
    }
  }

  async createPoll(poll: PollCreate): Promise<Poll> {
    return this.repository.create(poll);
  }

  async updatePoll(id: string, updates: Partial<Poll>): Promise<Poll> {
    return this.repository.update(id, updates);
  }

  async deletePoll(id: string): Promise<void> {
    return this.repository.delete(id);
  }
}
