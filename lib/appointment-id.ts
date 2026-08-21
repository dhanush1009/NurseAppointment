import { prisma } from "./prisma";

/**
 * Generates a unique appointment reference in the format SSP-YYYY-XXXXX
 * Uses an atomic counter stored in the database to ensure uniqueness.
 */
export async function generateAppointmentRef(): Promise<string> {
  const year = new Date().getFullYear();

  // Atomically increment the counter for this year
  const counter = await prisma.appointmentCounter.upsert({
    where: { year },
    create: { year, count: 1 },
    update: { count: { increment: 1 } },
  });

  const paddedCount = String(counter.count).padStart(5, "0");
  return `SSP-${year}-${paddedCount}`;
}
