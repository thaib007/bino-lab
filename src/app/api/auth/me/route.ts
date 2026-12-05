import { currentStudent, toPublicUser } from "@/lib/current-user";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const user = await currentStudent();
    if (!user) {
      return Response.json({ success: true, authenticated: false, user: null });
    }
    return Response.json({ success: true, authenticated: true, user: toPublicUser(user) });
  } catch (error) {
    console.error("Session lookup failed", error instanceof Error ? error.name : "error");
    return Response.json({ success: false, authenticated: false, user: null }, { status: 500 });
  }
}
