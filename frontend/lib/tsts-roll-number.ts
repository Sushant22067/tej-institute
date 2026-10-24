import "server-only";
import { randomInt } from "node:crypto";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";

/** Eight-digit numeric student roll number, generated server-side. */
export function newTSTSRollNumber() {
  return String(randomInt(10_000_000, 100_000_000));
}

/**
 * Create a registration with a unique roll number. The database unique index is
 * the final authority, so collisions are retried safely.
 */
export async function createTSTSRegistrationWithRollNumber(data: Omit<Prisma.TSTSRegistrationUncheckedCreateInput, "rollNumber">) {
  for (let attempt = 0; attempt < 8; attempt++) {
    try {
      return await prisma.tSTSRegistration.create({ data: { ...data, rollNumber: newTSTSRollNumber() } });
    } catch (error) {
      const uniqueCollision = error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002";
      if (!uniqueCollision || attempt === 7) throw error;
    }
  }
  throw new Error("Could not allocate a unique TSTS roll number.");
}

/** Assign a roll number to an older registration that has not yet been backfilled. */
export async function ensureTSTSRollNumber(id: string) {
  for (let attempt = 0; attempt < 8; attempt++) {
    const current = await prisma.tSTSRegistration.findUnique({ where: { id } });
    if (!current) throw new Error("TSTS registration not found.");
    if (current.rollNumber) return current;
    try {
      await prisma.tSTSRegistration.updateMany({ where: { id, rollNumber: null }, data: { rollNumber: newTSTSRollNumber() } });
    } catch (error) {
      const uniqueCollision = error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002";
      if (!uniqueCollision || attempt === 7) throw error;
    }
  }
  const result = await prisma.tSTSRegistration.findUnique({ where: { id } });
  if (!result?.rollNumber) throw new Error("Could not allocate a TSTS roll number.");
  return result;
}
