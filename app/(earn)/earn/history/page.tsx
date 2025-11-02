"use client";

import { useState, useEffect } from "react";

export default function HistoryPage() {
  const [earnings, setEarnings] = useState([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const res = await fetch(`/api/earn/history?filter=${filter}`);
        if (res.ok) {
          const data = await res.json();
          setEarnings(data);
        }
      } catch (error) {
        console.error("Error fetching history:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, [filter]);

  const getTypeColor = (type: string) => {
    switch (type) {
      case "task":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200";
      case "referral":
        return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200";
      case "bonus":
        return "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200";
      case "withdrawal":
        return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200";
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200";
    }
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-5xl">
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2">Earnings History</h1>
        <p className="text-muted-foreground">
          Track all your earnings and transactions
        </p>
      </div>

      <div className="mb-6 flex gap-2">
        <button
          onClick={() => setFilter("all")}
          className={`px-4 py-2 rounded-lg transition-colors ${
            filter === "all"
              ? "bg-primary text-primary-foreground"
              : "bg-muted hover:bg-muted/80"
          }`}
        >
          All
        </button>
        <button
          onClick={() => setFilter("task")}
          className={`px-4 py-2 rounded-lg transition-colors ${
            filter === "task"
              ? "bg-primary text-primary-foreground"
              : "bg-muted hover:bg-muted/80"
          }`}
        >
          Tasks
        </button>
        <button
          onClick={() => setFilter("referral")}
          className={`px-4 py-2 rounded-lg transition-colors ${
            filter === "referral"
              ? "bg-primary text-primary-foreground"
              : "bg-muted hover:bg-muted/80"
          }`}
        >
          Referrals
        </button>
        <button
          onClick={() => setFilter("bonus")}
          className={`px-4 py-2 rounded-lg transition-colors ${
            filter === "bonus"
              ? "bg-primary text-primary-foreground"
              : "bg-muted hover:bg-muted/80"
          }`}
        >
          Bonuses
        </button>
        <button
          onClick={() => setFilter("withdrawal")}
          className={`px-4 py-2 rounded-lg transition-colors ${
            filter === "withdrawal"
              ? "bg-primary text-primary-foreground"
              : "bg-muted hover:bg-muted/80"
          }`}
        >
          Withdrawals
        </button>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-20 bg-muted animate-pulse rounded-lg" />
          ))}
        </div>
      ) : earnings.length > 0 ? (
        <div className="border rounded-lg overflow-hidden">
          <table className="w-full">
            <thead className="bg-muted">
              <tr>
                <th className="px-4 py-3 text-left">Date</th>
                <th className="px-4 py-3 text-left">Description</th>
                <th className="px-4 py-3 text-left">Type</th>
                <th className="px-4 py-3 text-left">Status</th>
                <th className="px-4 py-3 text-right">Amount</th>
              </tr>
            </thead>
            <tbody>
              {earnings.map((earning: any) => (
                <tr key={earning.id} className="border-t hover:bg-muted/50">
                  <td className="px-4 py-3">
                    {new Date(earning.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3">{earning.description}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${getTypeColor(earning.type)}`}
                    >
                      {earning.type}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${
                        earning.status === "completed"
                          ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
                          : earning.status === "pending"
                            ? "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200"
                            : "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200"
                      }`}
                    >
                      {earning.status}
                    </span>
                  </td>
                  <td
                    className={`px-4 py-3 text-right font-medium ${
                      earning.type === "withdrawal" ? "text-red-600" : "text-green-600"
                    }`}
                  >
                    {earning.type === "withdrawal" ? "-" : "+"}$
                    {(Math.abs(earning.amount) / 100).toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="text-center py-12 bg-muted/50 rounded-lg">
          <p className="text-muted-foreground">
            No earnings history yet. Start completing tasks to earn money!
          </p>
        </div>
      )}
    </div>
  );
}
