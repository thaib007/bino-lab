import { db } from "@/db";
import { badges, userBadges } from "@/db/schema";
import { currentStudent } from "@/lib/current-user";
import { eq } from "drizzle-orm";
import { seedDatabase } from "@/db/seed";
import { logServerError, serverError } from "@/lib/public-error";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await seedDatabase();
    const allBadges = await db.select().from(badges);

    const user = await currentStudent();
    let unlockedBadgeIds: string[] = [];

    if (user) {
      const unlocked = await db
        .select({ badgeId: userBadges.badgeId })
        .from(userBadges)
        .where(eq(userBadges.userId, user.id));
      unlockedBadgeIds = unlocked.map((u) => u.badgeId).filter(Boolean) as string[];
    }

    const badgesWithStatus = allBadges.map((badge) => ({
      ...badge,
      unlocked: unlockedBadgeIds.includes(badge.id),
    }));

    return Response.json({ success: true, badges: badgesWithStatus });
  } catch (error) {
    logServerError("Failed to fetch badges", error);
    return serverError();
  }
}
