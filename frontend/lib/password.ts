import crypto from "crypto";

const KEY_LENGTH = 64;

const SCRYPT_OPTIONS = {
  N: 16384,
  r: 8,
  p: 1,
};

function deriveKey(
  password: string,
  salt: string
): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    crypto.scrypt(
      password,
      salt,
      KEY_LENGTH,
      SCRYPT_OPTIONS,
      (error, derivedKey) => {
        if (error) {
          reject(error);
          return;
        }

        resolve(derivedKey);
      }
    );
  });
}

export async function hashPassword(
  password: string
): Promise<string> {
  const salt = crypto
    .randomBytes(16)
    .toString("hex");

  const derivedKey = await deriveKey(
    password,
    salt
  );

  return `${salt}:${derivedKey.toString(
    "hex"
  )}`;
}

export async function verifyPassword(
  password: string,
  storedHash: string
): Promise<boolean> {
  const parts = storedHash.split(":");

  if (parts.length !== 2) {
    return false;
  }

  const [salt, storedKeyHex] = parts;

  if (!salt || !storedKeyHex) {
    return false;
  }

  let storedKey: Buffer;

  try {
    storedKey = Buffer.from(
      storedKeyHex,
      "hex"
    );
  } catch {
    return false;
  }

  const derivedKey = await deriveKey(
    password,
    salt
  );

  if (
    storedKey.length !==
    derivedKey.length
  ) {
    return false;
  }

  return crypto.timingSafeEqual(
    storedKey,
    derivedKey
  );
}

export function isValidPassword(
  password: string
): boolean {
  return (
    typeof password === "string" &&
    password.length >= 8 &&
    password.length <= 128
  );
}