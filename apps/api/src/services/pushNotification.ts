import axios from 'axios';
import { prisma } from '@swiplash/db';
import { EXPO_PUSH_URL, EXPO_PUSH_CHUNK_SIZE } from '@swiplash/config';

type Article = Awaited<ReturnType<typeof prisma.article.findFirstOrThrow>>;

interface ExpoPushMessage {
  to: string;
  title: string;
  body: string;
  data?: Record<string, string>;
  sound?: 'default';
  badge?: number;
}

function chunkArray<T>(arr: T[], size: number): T[][] {
  const chunks: T[][] = [];
  for (let i = 0; i < arr.length; i += size) {
    chunks.push(arr.slice(i, i + size));
  }
  return chunks;
}

export async function sendPushToUsers(article: Article, category?: string): Promise<number> {
  try {
    const users = await prisma.user.findMany({
      where: {
        pushToken: { not: null },
        ...(category
          ? {
              preferences: {
                path: ['categories'],
                array_contains: category,
              },
            }
          : {}),
      },
      select: { pushToken: true },
    });

    const tokens = users.map((u: { pushToken: string | null }) => u.pushToken!).filter(Boolean) as string[];
    if (tokens.length === 0) return 0;

    const messages: ExpoPushMessage[] = tokens.map((token: string) => ({
      to: token,
      title: '📰 Breaking News',
      body: article.title,
      sound: 'default',
      data: { articleId: article.id },
    }));

    const chunks = chunkArray(messages, EXPO_PUSH_CHUNK_SIZE);
    let totalSent = 0;

    for (const chunk of chunks) {
      await axios.post(EXPO_PUSH_URL, chunk, {
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          'Accept-Encoding': 'gzip, deflate',
        },
      });
      totalSent += chunk.length;
    }

    // Log notification
    await prisma.notificationLog.create({
      data: { articleId: article.id, count: totalSent },
    });

    return totalSent;
  } catch (error) {
    console.error('[PushNotification] Error sending push:', error);
    return 0;
  }
}
