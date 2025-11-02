import { auth } from "@/app/(auth)/auth";
import { withdrawal, earning } from "@/lib/db/schema";
import { eq, and, sql } from "drizzle-orm";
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
    const { amount, method, accountDetails } = await request.json();

    if (!amount || !method || !accountDetails) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    // Verify user has sufficient balance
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

    const balance = Number.parseInt(earningsResult[0]?.total || "0");

    if (balance < amount) {
      return NextResponse.json(
        { error: "Insufficient balance" },
        { status: 400 }
      );
    }

    // Create withdrawal request
    const newWithdrawal = await db
      .insert(withdrawal)
      .values({
        userId: session.user.id,
        amount: amount.toString(),
        method,
        accountDetails, // In production, encrypt this
        status: "pending",
      })
      .returning();

    // Create earning record for withdrawal
    await db.insert(earning).values({
      userId: session.user.id,
      amount: (-amount).toString(),
      type: "withdrawal",
      description: `Withdrawal request via ${method}`,
      referenceId: newWithdrawal[0].id,
      status: "pending",
    });

    return NextResponse.json({
      success: true,
      withdrawal: newWithdrawal[0],
    });
  } catch (error) {
    console.error("Error processing withdrawal:", error);
    return NextResponse.json(
      { error: "Failed to process withdrawal" },
      { status: 500 }
    );
  }
}
