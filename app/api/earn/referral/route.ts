import { auth } from "@/app/(auth)/auth";
import { referral, earning } from "@/lib/db/schema";
import { eq, and, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { NextResponse } from "next/server";
import { nanoid } from "nanoid";

// biome-ignore lint: Forbidden non-null assertion.
const client = postgres(process.env.POSTGRES_URL!);
const db = drizzle(client);

export async function GET() {
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    // Get or create referral code
    let userReferral = await db
      .select()
      .from(referral)
      .where(eq(referral.referrerId, session.user.id))
      .limit(1);

    if (userReferral.length === 0) {
      // Create new referral code
      const code = nanoid(10);
      const newReferral = await db
        .insert(referral)
        .values({
          referrerId: session.user.id,
          referralCode: code,
          status: "pending",
        })
        .returning();
      userReferral = newReferral;
    }

    // Get referral stats
    const referrals = await db
      .select()
      .from(referral)
      .where(eq(referral.referrerId, session.user.id));

    const totalReferrals = referrals.length;
    const activeReferrals = referrals.filter(
      (r) => r.status === "active" || r.status === "completed"
    ).length;

    // Calculate total earned from referrals
    const earningsResult = await db
      .select({
        total: sql<string>`COALESCE(SUM(CAST(${earning.amount} AS INTEGER)), 0)`,
      })
      .from(earning)
      .where(
        and(
          eq(earning.userId, session.user.id),
          eq(earning.type, "referral"),
          eq(earning.status, "completed")
        )
      );

    const totalEarned = Number.parseInt(earningsResult[0]?.total || "0");

    return NextResponse.json({
      code: userReferral[0].referralCode,
      totalReferrals,
      activeReferrals,
      totalEarned,
      referrals: referrals.map((r) => ({
        createdAt: r.createdAt,
        status: r.status,
        rewardAmount: r.rewardAmount || 0,
      })),
    });
  } catch (error) {
    console.error("Error fetching referral data:", error);
    return NextResponse.json(
      { error: "Failed to fetch referral data" },
      { status: 500 }
    );
  }
}
