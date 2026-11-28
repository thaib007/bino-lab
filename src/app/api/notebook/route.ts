import { db } from "@/db";
import { observationLogs, users } from "@/db/schema";
import { currentStudent, loginRequired } from "@/lib/current-user";
import { desc, eq, and } from "drizzle-orm";
import { seedDatabase } from "@/db/seed";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    const user = await currentStudent();
    if (!user) {
      return Response.json({ success: true, authenticated: false, logs: [], totalCount: 0 });
    }
    await seedDatabase();
    const { searchParams } = new URL(req.url);
    const subjectFilter = searchParams.get("subject");
    const experimentFilter = searchParams.get("experimentId");

    const conditions = [eq(observationLogs.userId, user.id)];
    if (subjectFilter) {
      conditions.push(eq(observationLogs.subject, subjectFilter));
    }
    if (experimentFilter) {
      conditions.push(eq(observationLogs.experimentId, experimentFilter));
    }

    const logs = await db
      .select()
      .from(observationLogs)
      .where(and(...conditions))
      .orderBy(desc(observationLogs.createdAt));

    return Response.json({
      success: true,
      totalCount: logs.length,
      logs,
    });
  } catch (error) {
    console.error("Failed to fetch observation logs:", error);
    return Response.json({ success: false, error: String(error) }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      experimentId,
      experimentTitle,
      subject,
      notes,
      readings,
      calculatedResult,
      standardValue,
      percentageError,
    } = body;

    const user = await currentStudent();
    if (!user) return loginRequired();

    const [newLog] = await db
      .insert(observationLogs)
      .values({
        userId: user.id,
        experimentId,
        experimentTitle,
        subject,
        notes: notes || "স্বয়ংক্রিয় ডিজিটাল ল্যাব খাতা পরিমাপ",
        readings: readings || [],
        calculatedResult: calculatedResult || "সফলভাবে রেকর্ড করা হয়েছে",
        standardValue: standardValue || "প্রমিত মান",
        percentageError: typeof percentageError === "number" ? percentageError : 0,
        verified: true,
      })
      .returning();

    // Give student +50 XP for saving practical sheet
    await db
      .update(users)
      .set({
        xp: (user.xp ?? 0) + 50,
        updatedAt: new Date(),
      })
      .where(eq(users.id, user.id));

    return Response.json({ success: true, log: newLog });
  } catch (error) {
    console.error("Failed to save observation log:", error);
    return Response.json({ success: false, error: String(error) }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const logId = searchParams.get("id");

    const user = await currentStudent();
    if (!user) return loginRequired();

    if (logId) {
      const deleted = await db
        .delete(observationLogs)
        .where(
          and(
            eq(observationLogs.id, parseInt(logId, 10)),
            eq(observationLogs.userId, user.id)
          )
        )
        .returning();

      return Response.json({ success: true, deletedCount: deleted.length });
    }

    return Response.json(
      { success: false, error: "Specify ?id=<logId> to delete an observation" },
      { status: 400 }
    );
  } catch (error) {
    console.error("Failed to delete observation log:", error);
    return Response.json({ success: false, error: String(error) }, { status: 500 });
  }
}
