import crypto from "crypto";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";

const SESSION_COOKIE = "tej_session";

const SESSION_DURATION_DAYS = 30;

/**
 * Cookie security
 *
 * For local/LAN HTTP development:
 *   SESSION_COOKIE_SECURE=false
 *
 * For real HTTPS production:
 *   SESSION_COOKIE_SECURE=true
 *
 * If SESSION_COOKIE_SECURE is not specified, we automatically
 * enable Secure only when NEXT_PUBLIC_APP_URL starts with https://.
 */
function shouldUseSecureCookie(): boolean {
  const configured =
    process.env.SESSION_COOKIE_SECURE;

  if (configured === "true") {
    return true;
  }

  if (configured === "false") {
    return false;
  }

  const appUrl =
    process.env.NEXT_PUBLIC_APP_URL;

  if (appUrl) {
    return appUrl
      .trim()
      .toLowerCase()
      .startsWith("https://");
  }

  // Important:
  // Do NOT automatically use Secure merely because
  // NODE_ENV is "production".
  //
  // Your local LAN production server may still be HTTP.
  return false;
}

function createSessionToken(): string {
  return crypto
    .randomBytes(32)
    .toString("hex");
}

function hashSessionToken(
  token: string
): string {
  return crypto
    .createHash("sha256")
    .update(token)
    .digest("hex");
}

/**
 * Creates a login session and stores the session token
 * in an HttpOnly cookie.
 */
export async function createSession(
  userId: string
) {
  const token =
    createSessionToken();

  const tokenHash =
    hashSessionToken(token);

  const expiresAt = new Date(
    Date.now() +
      SESSION_DURATION_DAYS *
        24 *
        60 *
        60 *
        1000
  );

  await prisma.session.create({
    data: {
      tokenHash,
      userId,
      expiresAt,
    },
  });

  const cookieStore =
    await cookies();

  cookieStore.set({
    name: SESSION_COOKIE,
    value: token,

    httpOnly: true,

    secure:
      shouldUseSecureCookie(),

    sameSite: "lax",

    path: "/",

    expires: expiresAt,
  });

  return {
    expiresAt,
  };
}

/**
 * Gets the currently authenticated user.
 *
 * Returns null when:
 * - No session cookie exists
 * - Session does not exist
 * - Session has expired
 * - User is not active
 */
export async function getCurrentUser() {
  const cookieStore =
    await cookies();

  const token =
    cookieStore.get(
      SESSION_COOKIE
    )?.value;

  if (!token) {
    return null;
  }

  const tokenHash =
    hashSessionToken(token);

  const session =
    await prisma.session.findUnique({
      where: {
        tokenHash,
      },

      include: {
        user: true,
      },
    });

  /**
   * Session token doesn't exist in database.
   */
  if (!session) {
    cookieStore.delete({
      name: SESSION_COOKIE,
      path: "/",
    });

    return null;
  }

  /**
   * Session has expired.
   */
  if (
    session.expiresAt <=
    new Date()
  ) {
    await prisma.session.delete({
      where: {
        id: session.id,
      },
    });

    cookieStore.delete({
      name: SESSION_COOKIE,
      path: "/",
    });

    return null;
  }

  /**
   * User is no longer active.
   */
  if (
    session.user.status !==
    "ACTIVE"
  ) {
    await prisma.session.deleteMany({
      where: {
        tokenHash,
      },
    });

    cookieStore.delete({
      name: SESSION_COOKIE,
      path: "/",
    });

    return null;
  }

  return session.user;
}

/**
 * Destroys the current user's session.
 */
export async function destroySession() {
  const cookieStore =
    await cookies();

  const token =
    cookieStore.get(
      SESSION_COOKIE
    )?.value;

  if (token) {
    const tokenHash =
      hashSessionToken(token);

    await prisma.session.deleteMany({
      where: {
        tokenHash,
      },
    });
  }

  cookieStore.delete({
    name: SESSION_COOKIE,
    path: "/",
  });
}

/**
 * Destroys every session belonging to a user.
 *
 * Useful when:
 * - Password is changed
 * - Account security is reset
 * - Admin wants to log a user out everywhere
 */
export async function destroyAllUserSessions(
  userId: string
) {
  await prisma.session.deleteMany({
    where: {
      userId,
    },
  });
}