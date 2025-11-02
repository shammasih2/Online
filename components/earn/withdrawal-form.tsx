"use client";

import { useState } from "react";

interface WithdrawalFormProps {
  balance: number;
}

export function WithdrawalForm({ balance }: WithdrawalFormProps) {
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState("paypal");
  const [accountDetails, setAccountDetails] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const minWithdrawal = 1000; // $10.00 in cents

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess(false);

    const amountInCents = Math.round(Number.parseFloat(amount) * 100);

    if (amountInCents < minWithdrawal) {
      setError("Minimum withdrawal amount is $10.00");
      return;
    }

    if (amountInCents > balance) {
      setError("Insufficient balance");
      return;
    }

    if (!accountDetails.trim()) {
      setError("Please provide account details");
      return;
    }

    setIsSubmitting(true);

    try {
      const res = await fetch("/api/earn/withdraw", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: amountInCents,
          method,
          accountDetails,
        }),
      });

      if (res.ok) {
        setSuccess(true);
        setAmount("");
        setAccountDetails("");
        setTimeout(() => {
          window.location.reload();
        }, 2000);
      } else {
        const data = await res.json();
        setError(data.error || "Failed to process withdrawal");
      }
    } catch (error) {
      setError("An error occurred. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const getPlaceholder = () => {
    switch (method) {
      case "paypal":
        return "your-email@example.com";
      case "bank":
        return "Account number and routing number";
      case "crypto":
        return "Wallet address";
      case "gift_card":
        return "Email address for gift card delivery";
      default:
        return "Account details";
    }
  };

  return (
    <div className="p-6 border rounded-lg bg-card">
      <h2 className="text-2xl font-bold mb-4">Request Withdrawal</h2>

      {success && (
        <div className="mb-4 p-4 bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200 rounded-lg">
          Withdrawal request submitted successfully! It will be processed within
          3-5 business days.
        </div>
      )}

      {error && (
        <div className="mb-4 p-4 bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200 rounded-lg">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-2">
            Withdrawal Amount
          </label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
              $
            </span>
            <input
              type="number"
              step="0.01"
              min="10"
              max={(balance / 100).toFixed(2)}
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="10.00"
              className="w-full pl-8 pr-4 py-2 border rounded-lg bg-background"
              required
            />
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            Available: ${(balance / 100).toFixed(2)} | Minimum: $10.00
          </p>
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">
            Payment Method
          </label>
          <select
            value={method}
            onChange={(e) => setMethod(e.target.value)}
            className="w-full px-4 py-2 border rounded-lg bg-background"
          >
            <option value="paypal">PayPal</option>
            <option value="bank">Bank Transfer</option>
            <option value="crypto">Cryptocurrency</option>
            <option value="gift_card">Gift Card</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">
            Account Details
          </label>
          <textarea
            value={accountDetails}
            onChange={(e) => setAccountDetails(e.target.value)}
            placeholder={getPlaceholder()}
            rows={3}
            className="w-full px-4 py-2 border rounded-lg bg-background resize-none"
            required
          />
          <p className="text-xs text-muted-foreground mt-1">
            Your information is encrypted and secure
          </p>
        </div>

        <button
          type="submit"
          disabled={isSubmitting || balance < minWithdrawal}
          className="w-full px-4 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-medium"
        >
          {isSubmitting ? "Processing..." : "Submit Withdrawal Request"}
        </button>
      </form>
    </div>
  );
}
