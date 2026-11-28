import { db } from "@/db";
import { users, userBadges, badges } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import { seedDatabase } from "@/db/seed";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await seedDatabase();
    const studentUsers = await db.select().from(users).limit(1);
    if (studentUsers.length === 0) {
      return Response.json({ success: false, error: "No user found" }, { status: 404 });
    }
    const user = studentUsers[0];

    const studentBadges = await db
      .select({
        badgeId: badges.id,
        nameBn: badges.nameBn,
        nameEn: badges.nameEn,
        descriptionBn: badges.descriptionBn,
        descriptionEn: badges.descriptionEn,
        category: badges.category,
        icon: badges.icon,
        xpBonus: badges.xpBonus,
        unlockedAt: userBadges.unlockedAt,
      })
      .from(userBadges)
      .innerJoin(badges, eq(userBadges.badgeId, badges.id))
      .where(eq(userBadges.userId, user.id))
      .orderBy(desc(userBadges.unlockedAt));

    return Response.json({
      success: true,
      user,
      badges: studentBadges,
    });
  } catch (error) {
    console.error("Failed to fetch profile:", error);
    return Response.json({ success: false, error: String(error) }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { xpDelta, badgeId } = body;

    const studentUsers = await db.select().from(users).limit(1);
    if (studentUsers.length === 0) {
      return Response.json({ success: false, error: "No user found" }, { status: 404 });
    }
    const user = studentUsers[0];
    const newXp = Math.max(0, (user.xp ?? 0) + (Number(xpDelta) || 0));

    // Calculate level based on XP
    let level = "শিক্ষানবিস বিজ্ঞানী (Junior Apprentice)";
    if (newXp >= 1000) {
      level = "সত্যেন্দ্রনাথ বসু ফেলো (Satyendra Nath Bose Fellow)";
    } else if (newXp >= 600) {
      level = "ড. কুদরাত-এ-খুদা গবেষক (Dr. Qudrat-i-Khuda Fellow)";
    } else if (newXp >= 350) {
      level = "তরুণ গবেষক (Young Researcher)";
    }

    const [updatedUser] = await db
      .update(users)
      .set({
        xp: newXp,
        level,
        updatedAt: new Date(),
      })
      .where(eq(users.id, user.id))
      .returning();

    // If badge unlocked
    if (badgeId) {
      const exists = await db
        .select()
        .from(userBadges)
        .where(eq(userBadges.userId, user.id))
        .then((rows) => rows.some((r) => r.badgeId === badgeId));

      if (!exists) {
        await db.insert(userBadges).values({
          userId: user.id,
          badgeId,
        });
      }
    }

    return Response.json({ success: true, user: updatedUser });
  } catch (error) {
    console.error("Failed to update profile:", error);
    return Response.json({ success: false, error: String(error) }, { status: 500 });
  }
}
