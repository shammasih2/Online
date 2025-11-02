import { auth } from "@/app/(auth)/auth";
import { earning } from "@/lib/db/schema";
import { eq, and, desc } from "drizzle-orm";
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
    const filter = searchParams.get("filter");

    let earnings;
    if (filter && filter !== "all") {
      earnings = await db
        .select()
        .from(earning)
        .where(
          and(
            eq(earning.userId, session.user.id),
            eq(earning.type, filter as any)
          )
        )
        .orderBy(desc(earning.createdAt));
    } else {
      earnings = await db
        .select()
        .from(earning)
        .where(eq(earning.userId, session.user.id))
        .orderBy(desc(earning.createdAt));
    }

    return NextResponse.json(earnings);
  } catch (error) {
    console.error("Error fetching history:", error);
    return NextResponse.json(
      { error: "Failed to fetch history" },
      { status: 500 }
    );
  }
}
