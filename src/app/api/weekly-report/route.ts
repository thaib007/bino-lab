import { db } from "@/db";
import { weeklyReports, users, observationLogs, userBadges, badges } from "@/db/schema";
import { desc, eq } from "drizzle-orm";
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

    const reports = await db
      .select()
      .from(weeklyReports)
      .where(eq(weeklyReports.userId, user.id))
      .orderBy(desc(weeklyReports.generatedAt))
      .limit(1);

    const logs = await db
      .select()
      .from(observationLogs)
      .where(eq(observationLogs.userId, user.id));

    const studentBadges = await db
      .select({
        nameBn: badges.nameBn,
        nameEn: badges.nameEn,
        icon: badges.icon,
      })
      .from(userBadges)
      .innerJoin(badges, eq(userBadges.badgeId, badges.id))
      .where(eq(userBadges.userId, user.id));

    const latestReport = reports[0] || null;

    return Response.json({
      success: true,
      user,
      report: latestReport,
      totalObservations: logs.length,
      badgesCount: studentBadges.length,
      badges: studentBadges,
    });
  } catch (error) {
    console.error("Failed to fetch weekly report:", error);
    return Response.json({ success: false, error: String(error) }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { teacherFeedback, parentEmail } = body;

    const studentUsers = await db.select().from(users).limit(1);
    if (studentUsers.length === 0) {
      return Response.json({ success: false, error: "No user found" }, { status: 404 });
    }
    const user = studentUsers[0];

    if (parentEmail) {
      await db
        .update(users)
        .set({ parentEmail })
        .where(eq(users.id, user.id));
    }

    const logs = await db
      .select()
      .from(observationLogs)
      .where(eq(observationLogs.userId, user.id));

    const [newReport] = await db
      .insert(weeklyReports)
      .values({
        userId: user.id,
        weekNumber: 12,
        year: 2026,
        experimentsCompleted: logs.length,
        conceptsMastered: [
          "সরল দোলকের সূত্র ও কার্যকর দৈর্ঘ্য (L)",
          "ওহমের রৈখিক সম্পর্ক (V-I কার্ভ ও রোধ)",
          "এসিড-ক্ষারক প্রশমন টাইট্রেশন ও ইকুইভ্যালেন্স পয়েন্ট",
          "ল্যাবরেটরি সুরক্ষা বিধি ও শূন্য দুর্ঘটনা রেকর্ড",
        ],
        safetyHabitsScore: 99,
        xpGained: user.xp || 500,
        teacherFeedback: teacherFeedback || "শিক্ষক মন্তব্য: ল্যাব খাতায় পাঠসমূহ নির্ভুলভাবে নথিভুক্ত হয়েছে।",
        summaryTextBn: `${user.name} এই সপ্তাহে ${logs.length}টি পূর্ণাঙ্গ এনসিটিবি প্র্যাকটিক্যাল সম্পন্ন করেছে। কৌতূহলী অন্বেষণে বিজ্ঞানের মূল ভিত্তি আত্মস্থ করেছে।`,
        summaryTextEn: `${user.name} completed ${logs.length} full NCTB experiments with 99% safety rating this week.`,
      })
      .returning();

    return Response.json({ success: true, report: newReport });
  } catch (error) {
    console.error("Failed to generate weekly report:", error);
    return Response.json({ success: false, error: String(error) }, { status: 500 });
  }
}
