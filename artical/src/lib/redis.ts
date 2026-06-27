import Redis from "ioredis";

let REDIS_URL = process.env.REDIS_URL || "redis://127.0.0.1:6379";

// Automatically strip copy-paste typos from CLI commands
if (REDIS_URL.includes("redis-cli -u")) {
  const parts = REDIS_URL.split("redis-cli -u");
  if (parts.length > 1) {
    REDIS_URL = parts[1].trim();
  }
}

let redis: Redis | null = null;

try {
  redis = new Redis(REDIS_URL, {
    maxRetriesPerRequest: 1,
    retryStrategy(times) {
      if (times > 3) {
        return null; // Stop retrying and fail gracefully
      }
      return Math.min(times * 100, 2000);
    },
  });

  redis.on("error", (err) => {
    console.error("Redis connection error:", err.message);
  });
} catch (error) {
  console.error("Failed to initialize Redis client:", error);
}

export async function getCachedSummary(articleId: string): Promise<string | null> {
  if (!redis) return null;
  try {
    const data = await redis.get(`summary:${articleId}`);
    if (data) {
      const parsed = JSON.parse(data);
      return parsed.summary || null;
    }
  } catch (err) {
    console.error("Redis GET failed:", err);
  }
  return null;
}

export async function setCachedSummary(articleId: string, summary: string): Promise<void> {
  if (!redis) return;
  try {
    const value = JSON.stringify({ summary });
    // TTL of 24 hours (86400 seconds)
    await redis.set(`summary:${articleId}`, value, "EX", 86400);
  } catch (err) {
    console.error("Redis SET failed:", err);
  }
}

export async function invalidateCachedSummary(articleId: string): Promise<void> {
  if (!redis) return;
  try {
    await redis.del(`summary:${articleId}`);
  } catch (err) {
    console.error("Redis DEL failed:", err);
  }
}

export { redis };
