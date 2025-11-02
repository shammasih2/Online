"use client";

import { useState } from "react";

interface Task {
  id: string;
  title: string;
  description: string;
  category: string;
  reward: string;
  difficulty: string;
  estimatedTime: string;
  externalUrl?: string;
}

interface TaskCardProps {
  task: Task;
}

export function TaskCard({ task }: TaskCardProps) {
  const [isStarting, setIsStarting] = useState(false);

  const handleStartTask = async () => {
    setIsStarting(true);
    try {
      const res = await fetch("/api/earn/start-task", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ taskId: task.id }),
      });

      if (res.ok) {
        if (task.externalUrl) {
          window.open(task.externalUrl, "_blank");
        }
        // Redirect to task details or show success message
      }
    } catch (error) {
      console.error("Error starting task:", error);
    } finally {
      setIsStarting(false);
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case "survey":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200";
      case "video":
        return "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200";
      case "click":
        return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200";
      case "freelance":
        return "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200";
      case "affiliate":
        return "bg-pink-100 text-pink-800 dark:bg-pink-900 dark:text-pink-200";
      case "skill":
        return "bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-200";
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200";
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case "easy":
        return "text-green-600";
      case "medium":
        return "text-yellow-600";
      case "hard":
        return "text-red-600";
      default:
        return "text-gray-600";
    }
  };

  return (
    <div className="p-6 border rounded-lg bg-card hover:shadow-lg transition-all hover:scale-105">
      <div className="flex items-start justify-between mb-3">
        <span
          className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${getCategoryColor(task.category)}`}
        >
          {task.category}
        </span>
        <span className={`text-sm font-semibold ${getDifficultyColor(task.difficulty)}`}>
          {task.difficulty}
        </span>
      </div>

      <h3 className="text-lg font-bold mb-2">{task.title}</h3>
      <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
        {task.description}
      </p>

      <div className="flex items-center justify-between mb-4">
        <div className="text-sm text-muted-foreground">
          ⏱️ {task.estimatedTime}
        </div>
        <div className="text-xl font-bold text-green-600">
          ${(Number.parseInt(task.reward) / 100).toFixed(2)}
        </div>
      </div>

      <button
        onClick={handleStartTask}
        disabled={isStarting}
        className="w-full px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isStarting ? "Starting..." : "Start Task"}
      </button>
    </div>
  );
}
