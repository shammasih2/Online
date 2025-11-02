"use client";

import { useState } from "react";

interface ReferralLinkProps {
  code: string;
  loading: boolean;
}

export function ReferralLink({ code, loading }: ReferralLinkProps) {
  const [copied, setCopied] = useState(false);
  const referralUrl = `${typeof window !== "undefined" ? window.location.origin : ""}/register?ref=${code}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(referralUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error("Failed to copy:", error);
    }
  };

  const handleShare = async (platform: string) => {
    const text = "Join me on this amazing earning platform and start making money online!";
    const urls: Record<string, string> = {
      twitter: `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(referralUrl)}`,
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(referralUrl)}`,
      linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(referralUrl)}`,
      whatsapp: `https://wa.me/?text=${encodeURIComponent(text + " " + referralUrl)}`,
    };

    if (urls[platform]) {
      window.open(urls[platform], "_blank", "width=600,height=400");
    }
  };

  return (
    <div className="p-6 border rounded-lg bg-card">
      <h2 className="text-2xl font-bold mb-4">Your Referral Link</h2>
      <p className="text-muted-foreground mb-4">
        Share this link with your friends and earn rewards when they sign up and
        complete their first task.
      </p>

      {loading ? (
        <div className="h-12 bg-muted animate-pulse rounded-lg mb-4" />
      ) : (
        <div className="flex gap-2 mb-4">
          <input
            type="text"
            value={referralUrl}
            readOnly
            className="flex-1 px-4 py-2 border rounded-lg bg-background"
          />
          <button
            onClick={handleCopy}
            className="px-6 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
          >
            {copied ? "Copied!" : "Copy"}
          </button>
        </div>
      )}

      <div className="mb-4">
        <div className="text-sm font-semibold mb-2">Share on social media:</div>
        <div className="flex gap-2">
          <button
            onClick={() => handleShare("twitter")}
            className="flex-1 px-4 py-2 border rounded-lg hover:bg-muted transition-colors"
            disabled={loading}
          >
            Twitter
          </button>
          <button
            onClick={() => handleShare("facebook")}
            className="flex-1 px-4 py-2 border rounded-lg hover:bg-muted transition-colors"
            disabled={loading}
          >
            Facebook
          </button>
          <button
            onClick={() => handleShare("linkedin")}
            className="flex-1 px-4 py-2 border rounded-lg hover:bg-muted transition-colors"
            disabled={loading}
          >
            LinkedIn
          </button>
          <button
            onClick={() => handleShare("whatsapp")}
            className="flex-1 px-4 py-2 border rounded-lg hover:bg-muted transition-colors"
            disabled={loading}
          >
            WhatsApp
          </button>
        </div>
      </div>

      <div className="p-4 bg-muted/50 rounded-lg">
        <div className="text-sm font-semibold mb-2">Your Referral Code:</div>
        <div className="text-2xl font-mono font-bold">
          {loading ? "..." : code || "Generating..."}
        </div>
      </div>
    </div>
  );
}
