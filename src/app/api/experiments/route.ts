import { db } from "@/db";
import { experiments } from "@/db/schema";
import { seedDatabase } from "@/db/seed";
import { logServerError, serverError } from "@/lib/public-error";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await seedDatabase();
    const allExperiments = await db.select().from(experiments);
    return Response.json({ success: true, experiments: allExperiments });
  } catch (error) {
    logServerError("Failed to fetch experiments", error);
    return serverError();
  }
}
