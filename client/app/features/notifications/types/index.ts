export type NotificationType = 'poll_created' | 'vote_received';

export interface NotificationActor {
  id: string;
  name: string;
  email: string;
  avatarUrl: string;
}

export interface Notification {
  id: string;
  recipientId: string;
  actorId: string | null;
  type: NotificationType;
  content: string;
  metadata: Record<string, unknown> | null;
  actor: NotificationActor | null;
  createdAt: string;
  readAt: string | null;
}

export interface NotificationPage {
  items: Notification[];
  limit: number;
  nextCursor: string | null;
  hasNext: boolean;
}

export type NotificationCount = number;
