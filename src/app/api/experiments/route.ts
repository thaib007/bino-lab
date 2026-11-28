import { db } from "@/db";
import { experiments } from "@/db/schema";
import { seedDatabase } from "@/db/seed";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await seedDatabase();
    const allExperiments = await db.select().from(experiments);
    return Response.json({ success: true, experiments: allExperiments });
  } catch (error) {
    console.error("Failed to fetch experiments:", error);
    return Response.json({ success: false, error: String(error) }, { status: 500 });
  }
}
