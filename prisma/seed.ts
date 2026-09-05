import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";
import crypto from "crypto";

const connectionString =
  process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error(
    "DATABASE_URL is missing from .env"
  );
}

const adapter = new PrismaPg({
  connectionString,
});

const prisma = new PrismaClient({
  adapter,
});

const ADMIN_NAME =
  process.env.TEJ_ADMIN_NAME ||
  "TEJ Administrator";

const ADMIN_EMAIL =
  process.env.TEJ_ADMIN_EMAIL ||
  "admin@tej-institute.local";

const ADMIN_MOBILE =
  process.env.TEJ_ADMIN_MOBILE ||
  "9999999999";

const ADMIN_PASSWORD =
  process.env.TEJ_ADMIN_PASSWORD;

if (!ADMIN_PASSWORD) {
  throw new Error(
    "TEJ_ADMIN_PASSWORD is missing from .env"
  );
}

if (ADMIN_PASSWORD.length < 12) {
  throw new Error(
    "TEJ_ADMIN_PASSWORD must contain at least 12 characters."
  );
}

function hashPassword(
  password: string
): Promise<string> {
  return new Promise(
    (resolve, reject) => {
      const salt =
        crypto
          .randomBytes(16)
          .toString("hex");

      crypto.scrypt(
        password,
        salt,
        64,
        {
          N: 16384,
          r: 8,
          p: 1,
        },
        (
          error,
          derivedKey
        ) => {
          if (error) {
            reject(error);
            return;
          }

          resolve(
            `${salt}:${derivedKey.toString(
              "hex"
            )}`
          );
        }
      );
    }
  );
}

async function main() {
  console.log(
    "Creating/verifying TEJ Administrator..."
  );

  const passwordHash =
    await hashPassword(
      ADMIN_PASSWORD
    );

  const email =
    ADMIN_EMAIL
      .trim()
      .toLowerCase();

  const existing =
    await prisma.user.findUnique({
      where: {
        email,
      },
    });

  if (existing) {
    const admin =
      await prisma.user.update({
        where: {
          id: existing.id,
        },
        data: {
          name: ADMIN_NAME,
          mobile: ADMIN_MOBILE,
          email,
          passwordHash,
          role: "ADMIN",
          status: "ACTIVE",
        },
      });

    console.log(
      "Existing account converted to ADMIN."
    );

    console.log(
      `Admin email: ${admin.email}`
    );

    return;
  }

  const admin =
    await prisma.user.create({
      data: {
        name: ADMIN_NAME,
        email,
        mobile: ADMIN_MOBILE,
        passwordHash,
        role: "ADMIN",
        status: "ACTIVE",
      },
    });

  console.log(
    "Admin account created successfully."
  );

  console.log(
    `Admin email: ${admin.email}`
  );
}

main()
  .catch((error) => {
    console.error(
      "Admin seed failed:"
    );

    console.error(error);

    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });