import { auth } from "@/app/(auth)/auth";
import { earning, userTask, task } from "@/lib/db/schema";
import { eq, and, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { NextResponse } from "next/server";

// biome-ignore lint: Forbidden non-null assertion.
const client = postgres(process.env.POSTGRES_URL!);
const db = drizzle(client);

export async function GET() {
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    // Get total earnings
    const earningsResult = await db
      .select({
        total: sql<string>`COALESCE(SUM(CAST(${earning.amount} AS INTEGER)), 0)`,
      })
      .from(earning)
      .where(
        and(
          eq(earning.userId, session.user.id),
          eq(earning.status, "completed")
        )
      );

    const totalEarnings = Number.parseInt(earningsResult[0]?.total || "0");

    // Get pending earnings
    const pendingResult = await db
      .select({
        total: sql<string>`COALESCE(SUM(CAST(${earning.amount} AS INTEGER)), 0)`,
      })
      .from(earning)
      .where(
        and(eq(earning.userId, session.user.id), eq(earning.status, "pending"))
      );

    const pendingEarnings = Number.parseInt(pendingResult[0]?.total || "0");

    // Get completed tasks count
    const completedTasksResult = await db
      .select({ count: sql<string>`COUNT(*)` })
      .from(userTask)
      .where(
        and(
          eq(userTask.userId, session.user.id),
          eq(userTask.status, "completed")
        )
      );

    const completedTasks = Number.parseInt(
      completedTasksResult[0]?.count || "0"
    );

    // Get available tasks count
    const availableTasksResult = await db
      .select({ count: sql<string>`COUNT(*)` })
      .from(task)
      .where(eq(task.isActive, true));

    const availableTasks = Number.parseInt(
      availableTasksResult[0]?.count || "0"
    );

    return NextResponse.json({
      totalEarnings,
      pendingEarnings,
      completedTasks,
      availableTasks,
      withdrawnAmount: 0, // TODO: Calculate from withdrawals table
    });
  } catch (error) {
    console.error("Error fetching stats:", error);
    return NextResponse.json(
      { error: "Failed to fetch stats" },
      { status: 500 }
    );
  }
}
