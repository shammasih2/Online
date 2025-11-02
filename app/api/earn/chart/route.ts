import { auth } from "@/app/(auth)/auth";
import { earning } from "@/lib/db/schema";
import { eq, and, gte, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { NextResponse } from "next/server";

// biome-ignore lint: Forbidden non-null assertion.
const client = postgres(process.env.POSTGRES_URL!);
const db = drizzle(client);

export async function GET(request: Request) {
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const period = searchParams.get("period") || "week";

    // Calculate date range
    const now = new Date();
    let startDate = new Date();
    let groupBy = "day";

    switch (period) {
      case "week":
        startDate.setDate(now.getDate() - 7);
        groupBy = "day";
        break;
      case "month":
        startDate.setMonth(now.getMonth() - 1);
        groupBy = "day";
        break;
      case "year":
        startDate.setFullYear(now.getFullYear() - 1);
        groupBy = "month";
        break;
    }

    // Fetch earnings grouped by date
    const earnings = await db
      .select({
        date: sql<string>`DATE(${earning.createdAt})`,
        amount: sql<string>`COALESCE(SUM(CAST(${earning.amount} AS INTEGER)), 0)`,
      })
      .from(earning)
      .where(
        and(
          eq(earning.userId, session.user.id),
          eq(earning.status, "completed"),
          gte(earning.createdAt, startDate)
        )
      )
      .groupBy(sql`DATE(${earning.createdAt})`)
      .orderBy(sql`DATE(${earning.createdAt})`);

    // Fill in missing dates with zero values
    const chartData = [];
    const currentDate = new Date(startDate);

    while (currentDate <= now) {
      const dateStr = currentDate.toISOString().split("T")[0];
      const existing = earnings.find((e) => e.date === dateStr);

      chartData.push({
        date: dateStr,
        amount: existing ? Number.parseInt(existing.amount) : 0,
      });

      currentDate.setDate(currentDate.getDate() + 1);
    }

    return NextResponse.json(chartData);
  } catch (error) {
    console.error("Error fetching chart data:", error);
    return NextResponse.json(
      { error: "Failed to fetch chart data" },
      { status: 500 }
    );
  }
}
