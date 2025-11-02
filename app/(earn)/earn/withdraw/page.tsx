"use client";

import { useState, useEffect } from "react";
import { WithdrawalForm } from "@/components/earn/withdrawal-form";

export default function WithdrawPage() {
  const [balance, setBalance] = useState(0);
  const [withdrawals, setWithdrawals] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [balanceRes, withdrawalsRes] = await Promise.all([
          fetch("/api/earn/stats"),
          fetch("/api/earn/withdrawals"),
        ]);

        if (balanceRes.ok) {
          const data = await balanceRes.json();
          setBalance(data.totalEarnings - data.withdrawnAmount || 0);
        }

        if (withdrawalsRes.ok) {
          const data = await withdrawalsRes.json();
          setWithdrawals(data);
        }
      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200";
      case "processing":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200";
      case "pending":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200";
      case "rejected":
        return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200";
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200";
    }
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-5xl">
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2">Withdraw Earnings</h1>
        <p className="text-muted-foreground">
          Request a payout to your preferred payment method
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div className="p-6 border rounded-lg bg-card">
          <div className="text-sm text-muted-foreground mb-1">
            Available Balance
          </div>
          <div className="text-4xl font-bold text-green-600">
            ${loading ? "..." : (balance / 100).toFixed(2)}
          </div>
          <p className="text-sm text-muted-foreground mt-2">
            Minimum withdrawal: $10.00
          </p>
        </div>

        <div className="p-6 border rounded-lg bg-card">
          <div className="text-sm text-muted-foreground mb-1">
            Processing Time
          </div>
          <div className="text-2xl font-bold">3-5 Business Days</div>
          <p className="text-sm text-muted-foreground mt-2">
            Withdrawals are processed Monday through Friday
          </p>
        </div>
      </div>

      <WithdrawalForm balance={balance} />

      <div className="mt-8 p-6 border rounded-lg bg-card">
        <h2 className="text-2xl font-bold mb-4">Payment Methods</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 border rounded-lg">
            <h3 className="font-semibold mb-2">PayPal</h3>
            <p className="text-sm text-muted-foreground">
              Fast and secure. Receive funds within 1-2 business days.
            </p>
          </div>
          <div className="p-4 border rounded-lg">
            <h3 className="font-semibold mb-2">Bank Transfer</h3>
            <p className="text-sm text-muted-foreground">
              Direct deposit to your bank account. Takes 3-5 business days.
            </p>
          </div>
          <div className="p-4 border rounded-lg">
            <h3 className="font-semibold mb-2">Cryptocurrency</h3>
            <p className="text-sm text-muted-foreground">
              Bitcoin, Ethereum, or USDT. Instant transfer with low fees.
            </p>
          </div>
          <div className="p-4 border rounded-lg">
            <h3 className="font-semibold mb-2">Gift Cards</h3>
            <p className="text-sm text-muted-foreground">
              Amazon, iTunes, Google Play, and more. Delivered instantly.
            </p>
          </div>
        </div>
      </div>

      {withdrawals.length > 0 && (
        <div className="mt-8">
          <h2 className="text-2xl font-bold mb-4">Withdrawal History</h2>
          <div className="border rounded-lg overflow-hidden">
            <table className="w-full">
              <thead className="bg-muted">
                <tr>
                  <th className="px-4 py-3 text-left">Date</th>
                  <th className="px-4 py-3 text-left">Method</th>
                  <th className="px-4 py-3 text-left">Status</th>
                  <th className="px-4 py-3 text-right">Amount</th>
                </tr>
              </thead>
              <tbody>
                {withdrawals.map((withdrawal: any) => (
                  <tr key={withdrawal.id} className="border-t hover:bg-muted/50">
                    <td className="px-4 py-3">
                      {new Date(withdrawal.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3 capitalize">
                      {withdrawal.method.replace("_", " ")}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(withdrawal.status)}`}
                      >
                        {withdrawal.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right font-medium">
                      ${(withdrawal.amount / 100).toFixed(2)}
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
