import { Queue, QueueEvents, type ConnectionOptions } from 'bullmq';

const redisUrl = new URL(process.env.REDIS_URL ?? 'redis://localhost:6379');

export const connection: ConnectionOptions = {
  host: redisUrl.hostname,
  port: Number(redisUrl.port || 6379),
  username: redisUrl.username || undefined,
  password: redisUrl.password || undefined,
  maxRetriesPerRequest: null,
};

export const PUBLISH_QUEUE = 'publish';
export const DEAD_LETTER_QUEUE = 'publish-dead-letter';

export interface PublishJobData {
  scheduledPostId: string;
  workspaceId: string;
}

export const publishQueue = new Queue<PublishJobData>(PUBLISH_QUEUE, {
  connection,
  defaultJobOptions: {
    attempts: 3,
    backoff: { type: 'exponential', delay: 5_000 },
    removeOnComplete: { age: 24 * 3600, count: 5_000 },
    removeOnFail: false,
  },
});

export const deadLetterQueue = new Queue(DEAD_LETTER_QUEUE, { connection });

export const publishQueueEvents = new QueueEvents(PUBLISH_QUEUE, { connection });
