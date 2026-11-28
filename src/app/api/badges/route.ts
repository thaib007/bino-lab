import { db } from "@/db";
import { badges, userBadges, users } from "@/db/schema";
import { eq } from "drizzle-orm";
import { seedDatabase } from "@/db/seed";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await seedDatabase();
    const allBadges = await db.select().from(badges);

    const studentUsers = await db.select().from(users).limit(1);
    let unlockedBadgeIds: string[] = [];

    if (studentUsers.length > 0) {
      const user = studentUsers[0];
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
    console.error("Failed to fetch badges:", error);
    return Response.json({ success: false, error: String(error) }, { status: 500 });
  }
}
