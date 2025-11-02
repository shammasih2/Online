import { auth } from "@/app/(auth)/auth";
import { userTask, task } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { NextResponse } from "next/server";

// biome-ignore lint: Forbidden non-null assertion.
const client = postgres(process.env.POSTGRES_URL!);
const db = drizzle(client);

export async function POST(request: Request) {
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { taskId } = await request.json();

    if (!taskId) {
      return NextResponse.json({ error: "Task ID required" }, { status: 400 });
    }

    // Verify task exists and is active
    const taskResult = await db
      .select()
      .from(task)
      .where(eq(task.id, taskId))
      .limit(1);

    if (taskResult.length === 0 || !taskResult[0].isActive) {
      return NextResponse.json(
        { error: "Task not found or inactive" },
        { status: 404 }
      );
    }

    // Create user task entry
    const newUserTask = await db
      .insert(userTask)
      .values({
        userId: session.user.id,
        taskId,
        status: "in_progress",
        startedAt: new Date(),
      })
      .returning();

    return NextResponse.json({
      success: true,
      userTask: newUserTask[0],
      task: taskResult[0],
    });
  } catch (error) {
    console.error("Error starting task:", error);
    return NextResponse.json(
      { error: "Failed to start task" },
      { status: 500 }
    );
  }
}
