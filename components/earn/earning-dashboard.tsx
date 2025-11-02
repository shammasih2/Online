interface EarningDashboardProps {
  stats: {
    totalEarnings: number;
    pendingEarnings: number;
    completedTasks: number;
    availableTasks: number;
  };
  loading: boolean;
}

export function EarningDashboard({ stats, loading }: EarningDashboardProps) {
  const cards = [
    {
      title: "Total Earnings",
      value: `$${(stats.totalEarnings / 100).toFixed(2)}`,
      description: "All-time earnings",
      color: "text-green-600",
    },
    {
      title: "Pending Earnings",
      value: `$${(stats.pendingEarnings / 100).toFixed(2)}`,
      description: "Being processed",
      color: "text-yellow-600",
    },
    {
      title: "Completed Tasks",
      value: stats.completedTasks.toString(),
      description: "Tasks finished",
      color: "text-blue-600",
    },
    {
      title: "Available Tasks",
      value: stats.availableTasks.toString(),
      description: "Ready to start",
      color: "text-purple-600",
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {cards.map((card, index) => (
        <div
          key={index}
          className="p-6 border rounded-lg bg-card hover:shadow-lg transition-shadow"
        >
          <div className="text-sm text-muted-foreground mb-2">
            {card.title}
          </div>
          {loading ? (
            <div className="h-10 bg-muted animate-pulse rounded mb-2" />
          ) : (
            <div className={`text-3xl font-bold mb-1 ${card.color}`}>
              {card.value}
            </div>
          )}
          <div className="text-xs text-muted-foreground">{card.description}</div>
        </div>
      ))}
    </div>
  );
}
