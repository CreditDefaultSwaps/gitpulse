"use client";

import { useState } from "react";
import Link from "next/link";

type DeliveryChannel = "screen" | "telegram" | "email";

interface GenerateResult {
  standup: string;
  commit_count: number;
  repo: string;
  date: string;
}

interface ApiError {
  error: string;
}

export default function GeneratePage() {
  const [repoUrl, setRepoUrl] = useState("");
  const [githubToken, setGithubToken] = useState("");
  const [channel, setChannel] = useState<DeliveryChannel>("screen");
  const [telegramChatId, setTelegramChatId] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<GenerateResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setResult(null);
    setError(null);

    try {
      const genRes = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ repo_url: repoUrl, github_token: githubToken }),
      });

      const genData: GenerateResult | ApiError = await genRes.json();

      if (!genRes.ok || "error" in genData) {
        setError("error" in genData ? genData.error : "Failed to generate standup.");
        return;
      }

      if (channel !== "screen") {
        const deliverRes = await fetch("/api/deliver", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            standup: genData.standup,
            channel,
            telegram_chat_id: channel === "telegram" ? telegramChatId : undefined,
            email: channel === "email" ? email : undefined,
          }),
        });

        if (!deliverRes.ok) {
          const deliverData: ApiError = await deliverRes.json();
          setError(deliverData.error ?? "Delivery failed.");
          return;
        }
      }

      setResult(genData);
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="bg-black text-white min-h-screen">
      {/* Nav */}
      <nav className="border-b border-white/10 px-6 py-4">
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <Link
            href="/"
            className="text-violet-400 font-bold text-xl tracking-tight"
          >
            GitPulse
          </Link>
          <span className="text-white/30 text-sm">Demo Generator</span>
        </div>
      </nav>

      <div className="max-w-2xl mx-auto px-6 py-14">
        <h1 className="text-3xl font-extrabold mb-2">Generate Standup</h1>
        <p className="text-white/50 mb-10 text-sm">
          Enter your GitHub repo and PAT to generate a standup from
          yesterday&apos;s commits. No account required.
        </p>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Repo URL */}
          <div>
            <label className="block text-sm font-medium text-white/70 mb-2">
              GitHub Repo URL
            </label>
            <input
              type="url"
              required
              placeholder="https://github.com/user/repo"
              value={repoUrl}
              onChange={(e) => setRepoUrl(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white placeholder-white/25 focus:outline-none focus:border-violet-500 transition-colors"
            />
          </div>

          {/* GitHub PAT */}
          <div>
            <label className="block text-sm font-medium text-white/70 mb-2">
              GitHub Personal Access Token
            </label>
            <input
              type="password"
              required
              placeholder="ghp_xxxxxxxxxxxxxxxxxxxx"
              value={githubToken}
              onChange={(e) => setGithubToken(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white placeholder-white/25 focus:outline-none focus:border-violet-500 transition-colors"
            />
            <p className="text-white/30 text-xs mt-1.5">
              Settings → Developer settings → Personal access tokens → Fine-grained or Classic (repo scope)
            </p>
          </div>

          {/* Delivery Channel */}
          <div>
            <label className="block text-sm font-medium text-white/70 mb-2">
              Delivery Channel
            </label>
            <select
              value={channel}
              onChange={(e) => setChannel(e.target.value as DeliveryChannel)}
              className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-violet-500 transition-colors appearance-none"
            >
              <option value="screen">Show on screen</option>
              <option value="telegram">Telegram</option>
              <option value="email">Email</option>
            </select>
          </div>

          {/* Conditional: Telegram Chat ID */}
          {channel === "telegram" && (
            <div>
              <label className="block text-sm font-medium text-white/70 mb-2">
                Telegram Chat ID
              </label>
              <input
                type="text"
                required
                placeholder="-1001234567890"
                value={telegramChatId}
                onChange={(e) => setTelegramChatId(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white placeholder-white/25 focus:outline-none focus:border-violet-500 transition-colors"
              />
              <p className="text-white/30 text-xs mt-1.5">
                Message @userinfobot on Telegram to get your Chat ID.
              </p>
            </div>
          )}

          {/* Conditional: Email */}
          {channel === "email" && (
            <div>
              <label className="block text-sm font-medium text-white/70 mb-2">
                Email Address
              </label>
              <input
                type="email"
                required
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white placeholder-white/25 focus:outline-none focus:border-violet-500 transition-colors"
              />
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-violet-600 hover:bg-violet-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold py-3 rounded-lg transition-colors"
          >
            {loading ? "🤖 Fetching commits and generating standup..." : "Generate Standup →"}
          </button>
        </form>

        {/* Error */}
        {error && (
          <div className="mt-8 p-4 rounded-lg border border-red-500/30 bg-red-500/10 text-red-400 text-sm">
            {error}
          </div>
        )}

        {/* Result */}
        {result && (
          <div className="mt-10">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-lg font-semibold">Your Standup</h2>
              <span className="text-white/30 text-xs">
                {result.commit_count} commit{result.commit_count !== 1 ? "s" : ""} · {result.date}
              </span>
            </div>
            <div className="bg-white/5 border border-white/10 rounded-xl overflow-hidden">
              <div className="bg-white/5 border-b border-white/10 px-4 py-2 flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-red-500/70" />
                <span className="w-3 h-3 rounded-full bg-yellow-500/70" />
                <span className="w-3 h-3 rounded-full bg-green-500/70" />
                <span className="ml-2 text-white/30 text-xs font-mono">
                  {result.repo}
                </span>
              </div>
              <pre className="p-6 text-sm text-white/85 font-mono leading-relaxed whitespace-pre-wrap">
                {result.standup}
              </pre>
            </div>
            <button
              onClick={() => navigator.clipboard.writeText(result.standup)}
              className="mt-3 text-sm text-violet-400 hover:text-violet-300 transition-colors"
            >
              Copy to clipboard
            </button>
            {channel !== "screen" && (
              <p className="mt-2 text-xs text-white/30">
                Delivered via {channel === "telegram" ? "Telegram" : "email"}.
              </p>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
