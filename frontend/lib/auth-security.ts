import { prisma } from "@/lib/prisma";

const WINDOW_MS = 15 * 60 * 1000;

const MAX_ATTEMPTS = 10;

const BLOCK_MS = 15 * 60 * 1000;

function getRateLimitId(key: string): string {
  return `rate-limit:${key}`;
}

export async function checkRateLimit(
  key: string
): Promise<boolean> {
  const now = new Date();

  const record =
    await prisma.authRateLimit.findUnique({
      where: {
        key,
      },
    });

  if (!record) {
    await prisma.authRateLimit.create({
      data: {
        id: getRateLimitId(key),
        key,
        attempts: 1,
        windowStart: now,
      },
    });

    return true;
  }

  if (
    record.blockedUntil &&
    record.blockedUntil > now
  ) {
    return false;
  }

  const elapsed =
    now.getTime() -
    record.windowStart.getTime();

  if (elapsed >= WINDOW_MS) {
    await prisma.authRateLimit.update({
      where: {
        key,
      },
      data: {
        attempts: 1,
        windowStart: now,
        blockedUntil: null,
      },
    });

    return true;
  }

  if (record.attempts >= MAX_ATTEMPTS) {
    await prisma.authRateLimit.update({
      where: {
        key,
      },
      data: {
        blockedUntil: new Date(
          now.getTime() + BLOCK_MS
        ),
      },
    });

    return false;
  }

  await prisma.authRateLimit.update({
    where: {
      key,
    },
    data: {
      attempts: {
        increment: 1,
      },
    },
  });

  return true;
}

export async function clearRateLimit(
  key: string
): Promise<void> {
  await prisma.authRateLimit.deleteMany({
    where: {
      key,
    },
  });
}

export function getClientIp(
  request: Request
): string {
  const forwarded =
    request.headers.get(
      "x-forwarded-for"
    );

  if (forwarded) {
    return (
      forwarded
        .split(",")[0]
        ?.trim() || "unknown"
    );
  }

  return (
    request.headers.get(
      "x-real-ip"
    ) || "unknown"
  );
}