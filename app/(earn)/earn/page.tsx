"use client";

import { useState, useEffect } from "react";
import { EarningDashboard } from "@/components/earn/earning-dashboard";
import { TaskCard } from "@/components/earn/task-card";
import { EarningsChart } from "@/components/earn/earnings-chart";

export default function EarnPage() {
  const [stats, setStats] = useState({
    totalEarnings: 0,
    pendingEarnings: 0,
    completedTasks: 0,
    availableTasks: 0,
  });

  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Fetch user stats and available tasks
    const fetchData = async () => {
      try {
        const [statsRes, tasksRes] = await Promise.all([
          fetch("/api/earn/stats"),
          fetch("/api/earn/tasks"),
        ]);

        if (statsRes.ok) {
          const statsData = await statsRes.json();
          setStats(statsData);
        }

        if (tasksRes.ok) {
          const tasksData = await tasksRes.json();
          setTasks(tasksData);
        }
      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2">Earn Money Online</h1>
        <p className="text-muted-foreground">
          Complete tasks, refer friends, and start earning today!
        </p>
      </div>

      <EarningDashboard stats={stats} loading={loading} />

      <div className="mt-8">
        <EarningsChart />
      </div>

      <div className="mt-12">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold">Available Tasks</h2>
          <div className="flex gap-2">
            <select className="px-4 py-2 border rounded-lg bg-background">
              <option value="all">All Categories</option>
              <option value="survey">Surveys</option>
              <option value="video">Watch Videos</option>
              <option value="click">Click Ads</option>
              <option value="freelance">Freelance</option>
              <option value="affiliate">Affiliate</option>
              <option value="skill">Skill-based</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div
                key={i}
                className="h-64 bg-muted animate-pulse rounded-lg"
              />
            ))}
          </div>
        ) : tasks.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {tasks.map((task: any) => (
              <TaskCard key={task.id} task={task} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12 bg-muted/50 rounded-lg">
            <p className="text-muted-foreground">
              No tasks available at the moment. Check back soon!
            </p>
          </div>
        )}
      </div>

      <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="p-6 border rounded-lg bg-card">
          <h3 className="text-xl font-bold mb-4">Referral Program</h3>
          <p className="text-muted-foreground mb-4">
            Earn $5 for every friend you refer who completes their first task!
          </p>
          <a
            href="/earn/referrals"
            className="inline-flex items-center justify-center px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
          >
            Get Your Referral Link
          </a>
        </div>

        <div className="p-6 border rounded-lg bg-card">
          <h3 className="text-xl font-bold mb-4">Earnings History</h3>
          <p className="text-muted-foreground mb-4">
            View all your completed tasks and earnings transactions.
          </p>
          <a
            href="/earn/history"
            className="inline-flex items-center justify-center px-4 py-2 border rounded-lg hover:bg-muted transition-colors"
          >
            View History
          </a>
        </div>
      </div>
    </div>
  );
}
