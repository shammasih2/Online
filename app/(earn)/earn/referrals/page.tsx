"use client";

import { useState, useEffect } from "react";
import { ReferralLink } from "@/components/earn/referral-link";

export default function ReferralsPage() {
  const [referralData, setReferralData] = useState({
    code: "",
    totalReferrals: 0,
    activeReferrals: 0,
    totalEarned: 0,
    referrals: [],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchReferralData = async () => {
      try {
        const res = await fetch("/api/earn/referral");
        if (res.ok) {
          const data = await res.json();
          setReferralData(data);
        }
      } catch (error) {
        console.error("Error fetching referral data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchReferralData();
  }, []);

  return (
    <div className="container mx-auto px-4 py-8 max-w-5xl">
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2">Referral Program</h1>
        <p className="text-muted-foreground">
          Invite friends and earn $5 for each successful referral!
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="p-6 border rounded-lg bg-card">
          <div className="text-sm text-muted-foreground mb-1">
            Total Referrals
          </div>
          <div className="text-3xl font-bold">
            {loading ? "..." : referralData.totalReferrals}
          </div>
        </div>
        <div className="p-6 border rounded-lg bg-card">
          <div className="text-sm text-muted-foreground mb-1">
            Active Referrals
          </div>
          <div className="text-3xl font-bold">
            {loading ? "..." : referralData.activeReferrals}
          </div>
        </div>
        <div className="p-6 border rounded-lg bg-card">
          <div className="text-sm text-muted-foreground mb-1">
            Total Earned
          </div>
          <div className="text-3xl font-bold">
            ${loading ? "..." : (referralData.totalEarned / 100).toFixed(2)}
          </div>
        </div>
      </div>

      <ReferralLink code={referralData.code} loading={loading} />

      <div className="mt-8 p-6 border rounded-lg bg-card">
        <h2 className="text-2xl font-bold mb-4">How It Works</h2>
        <div className="space-y-4">
          <div className="flex gap-4">
            <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold">
              1
            </div>
            <div>
              <h3 className="font-semibold mb-1">Share Your Link</h3>
              <p className="text-muted-foreground">
                Copy your unique referral link and share it with friends via
                social media, email, or messaging apps.
              </p>
            </div>
          </div>
          <div className="flex gap-4">
            <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold">
              2
            </div>
            <div>
              <h3 className="font-semibold mb-1">Friend Signs Up</h3>
              <p className="text-muted-foreground">
                Your friend clicks your link and creates an account on our
                platform.
              </p>
            </div>
          </div>
          <div className="flex gap-4">
            <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold">
              3
            </div>
            <div>
              <h3 className="font-semibold mb-1">Complete First Task</h3>
              <p className="text-muted-foreground">
                Once your friend completes their first task, you both earn a
                bonus!
              </p>
            </div>
          </div>
          <div className="flex gap-4">
            <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold">
              4
            </div>
            <div>
              <h3 className="font-semibold mb-1">Get Paid</h3>
              <p className="text-muted-foreground">
                Receive $5 instantly in your account. No limits on how many
                friends you can refer!
              </p>
            </div>
          </div>
        </div>
      </div>

      {referralData.referrals.length > 0 && (
        <div className="mt-8">
          <h2 className="text-2xl font-bold mb-4">Your Referrals</h2>
          <div className="border rounded-lg overflow-hidden">
            <table className="w-full">
              <thead className="bg-muted">
                <tr>
                  <th className="px-4 py-3 text-left">Date</th>
                  <th className="px-4 py-3 text-left">Status</th>
                  <th className="px-4 py-3 text-right">Earned</th>
                </tr>
              </thead>
              <tbody>
                {referralData.referrals.map((referral: any, index: number) => (
                  <tr key={index} className="border-t">
                    <td className="px-4 py-3">
                      {new Date(referral.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${
                          referral.status === "completed"
                            ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
                            : referral.status === "active"
                              ? "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200"
                              : "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200"
                        }`}
                      >
                        {referral.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right font-medium">
                      ${(referral.rewardAmount / 100).toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
