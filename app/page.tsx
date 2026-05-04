import Link from "next/link";

const SAMPLE_STANDUP = `📊 Daily Standup — April 25, 2026

✅ Yesterday:
• Fixed auth middleware race condition causing token refresh failures
• Added rate limiting to /api/leads (100 req/min per IP)
• Updated Stripe webhook handler for subscription cancellations
• Refactored user session store to use Redis

🔨 Today:
• Continue Stripe integration — add webhook retry logic
• Write tests for billing edge cases (failed payments, upgrades)
• Review PR #47 from Sarah on the notification system

🚧 Blockers: None`;

export default function Home() {
  return (
    <main className="bg-black text-white min-h-screen">
      {/* Nav */}
      <nav className="border-b border-white/10 px-6 py-4">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <span className="text-violet-400 font-bold text-xl tracking-tight">
            GitPulse
          </span>
          <div className="flex items-center gap-6">
            <Link
              href="/pricing"
              className="text-sm text-white/70 hover:text-white transition-colors"
            >
              Pricing
            </Link>
            <Link
              href="/generate"
              className="text-sm text-white/70 hover:text-white transition-colors"
            >
              Try it free →
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="max-w-5xl mx-auto px-6 pt-24 pb-20 text-center">
        <div className="inline-block mb-6 px-3 py-1 rounded-full border border-violet-500/40 bg-violet-500/10 text-violet-400 text-sm font-medium">
          AI-Powered Daily Standups
        </div>
        <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-6 leading-tight">
          Stop Writing Standups.
          <br />
          <span className="text-violet-400">Let AI Do It.</span>
        </h1>
        <p className="text-xl text-white/60 max-w-2xl mx-auto mb-10">
          GitPulse connects to your GitHub and generates your daily standup from
          your actual commits. Delivered to Telegram or email every morning at 8 AM.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            href="/generate"
            className="inline-block bg-violet-600 hover:bg-violet-500 text-white font-semibold px-8 py-4 rounded-lg text-lg transition-colors"
          >
            Try GitPulse Free
          </Link>
          <Link
            href="/pricing"
            className="inline-block border border-white/20 hover:border-violet-500 text-white font-semibold px-8 py-4 rounded-lg text-lg transition-colors"
          >
            View Pricing
          </Link>
        </div>

        {/* Social Proof */}
        <div className="mt-12 flex items-center justify-center gap-2 text-white/40 text-sm">
          <span className="flex -space-x-2">
            {["bg-violet-500", "bg-pink-500", "bg-blue-500", "bg-green-500", "bg-orange-500"].map(
              (c, i) => (
                <span
                  key={i}
                  className={`w-8 h-8 rounded-full ${c} border-2 border-black flex items-center justify-center text-xs font-bold text-white`}
                >
                  {String.fromCharCode(65 + i)}
                </span>
              )
            )}
          </span>
          <span className="ml-2">
            <strong className="text-white/70">50+ developers</strong> already waiting
          </span>
        </div>
      </section>

      {/* How It Works */}
      <section className="border-t border-white/10 py-20">
        <div className="max-w-5xl mx-auto px-6">
          <h2 className="text-3xl font-bold text-center mb-14">
            How It Works
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: "🔗",
                title: "Connect GitHub",
                desc: "Connect your GitHub repo with a Personal Access Token. No OAuth setup required.",
              },
              {
                icon: "🤖",
                title: "AI Reads Your Commits",
                desc: "Every morning at 8 AM, AI reads your commits from the past 24 hours and understands what you built.",
              },
              {
                icon: "📬",
                title: "Get Your Standup",
                desc: "Receive a polished standup message delivered to Telegram or email — ready to paste.",
              },
            ].map((step) => (
              <div
                key={step.title}
                className="bg-white/5 border border-white/10 rounded-xl p-6"
              >
                <div className="text-4xl mb-4">{step.icon}</div>
                <h3 className="text-lg font-semibold mb-2">{step.title}</h3>
                <p className="text-white/60 text-sm leading-relaxed">
                  {step.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Example Output */}
      <section className="border-t border-white/10 py-20 bg-white/[0.02]">
        <div className="max-w-5xl mx-auto px-6">
          <h2 className="text-3xl font-bold text-center mb-4">
            Example Output
          </h2>
          <p className="text-center text-white/50 mb-10 text-sm">
            Here&apos;s what GitPulse generates from a real day of work:
          </p>
          <div className="max-w-2xl mx-auto bg-white/5 border border-white/10 rounded-xl overflow-hidden">
            <div className="bg-white/5 border-b border-white/10 px-4 py-2 flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-red-500/70" />
              <span className="w-3 h-3 rounded-full bg-yellow-500/70" />
              <span className="w-3 h-3 rounded-full bg-green-500/70" />
              <span className="ml-2 text-white/30 text-xs font-mono">
                standup.txt
              </span>
            </div>
            <pre className="p-6 text-sm text-white/80 font-mono leading-relaxed whitespace-pre-wrap">
              {SAMPLE_STANDUP}
            </pre>
          </div>
        </div>
      </section>

      {/* Pricing Teaser */}
      <section className="border-t border-white/10 py-20">
        <div className="max-w-5xl mx-auto px-6">
          <h2 className="text-3xl font-bold text-center mb-14">Pricing</h2>
          <div className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto">
            {/* Developer */}
            <div className="bg-white/5 border border-white/10 rounded-xl p-8">
              <div className="text-white/50 text-sm font-medium uppercase tracking-wider mb-2">
                Developer
              </div>
              <div className="text-4xl font-bold mb-1">$12</div>
              <div className="text-white/40 text-sm mb-8">per dev / month</div>
              <ul className="space-y-3 text-sm text-white/70">
                {[
                  "Unlimited GitHub repos",
                  "Telegram + Email delivery",
                  "Daily standup generation",
                  "Claude AI powered",
                ].map((f) => (
                  <li key={f} className="flex items-center gap-2">
                    <span className="text-violet-400">✓</span> {f}
                  </li>
                ))}
              </ul>
              <Link
                href="/pricing"
                className="mt-8 block text-center border border-white/20 hover:border-violet-500 text-white font-medium px-6 py-3 rounded-lg transition-colors"
              >
                Get Started
              </Link>
            </div>

            {/* Team */}
            <div className="bg-violet-600/10 border-2 border-violet-500/50 rounded-xl p-8 relative">
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-violet-500 text-white text-xs font-bold px-3 py-1 rounded-full">
                MOST POPULAR
              </div>
              <div className="text-violet-400 text-sm font-medium uppercase tracking-wider mb-2">
                Team
              </div>
              <div className="text-4xl font-bold mb-1">$49</div>
              <div className="text-white/40 text-sm mb-8">per month</div>
              <ul className="space-y-3 text-sm text-white/70">
                {[
                  "Everything in Developer",
                  "Slack + Discord delivery",
                  "Team standup aggregation",
                  "Admin dashboard",
                  "Priority support",
                ].map((f) => (
                  <li key={f} className="flex items-center gap-2">
                    <span className="text-violet-400">✓</span> {f}
                  </li>
                ))}
              </ul>
              <Link
                href="/pricing"
                className="mt-8 block text-center bg-violet-600 hover:bg-violet-500 text-white font-semibold px-6 py-3 rounded-lg transition-colors"
              >
                Start Free Trial
              </Link>
            </div>

            {/* Enterprise */}
            <div className="bg-white/5 border border-white/10 rounded-xl p-8">
              <div className="text-white/50 text-sm font-medium uppercase tracking-wider mb-2">
                Enterprise
              </div>
              <div className="text-4xl font-bold mb-1">Custom</div>
              <div className="text-white/40 text-sm mb-8">contact us</div>
              <ul className="space-y-3 text-sm text-white/70">
                {[
                  "Everything in Team",
                  "SSO / SAML",
                  "Custom integrations",
                  "Dedicated support",
                  "SLA guarantee",
                ].map((f) => (
                  <li key={f} className="flex items-center gap-2">
                    <span className="text-violet-400">✓</span> {f}
                  </li>
                ))}
              </ul>
              <a
                href="mailto:hello@gitpulse.dev?subject=Enterprise%20Inquiry"
                className="mt-8 block text-center border border-white/20 hover:border-violet-500 text-white font-medium px-6 py-3 rounded-lg transition-colors"
              >
                Contact Sales
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Waitlist CTA */}
      <section className="border-t border-white/10 py-20 bg-white/[0.02]">
        <div className="max-w-xl mx-auto px-6 text-center">
          <h2 className="text-2xl font-bold mb-3">
            Join 50+ developers on the waitlist
          </h2>
          <p className="text-white/60 mb-8">
            Get early access + 50% off your first 3 months. No spam.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/pricing#waitlist"
              className="inline-block bg-violet-600 hover:bg-violet-500 text-white font-semibold px-8 py-4 rounded-lg text-lg transition-colors"
            >
              Join the Waitlist
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/10 py-8 text-center text-white/30 text-sm">
        Built overnight by Night Shift AI 🌙
      </footer>
    </main>
  );
}
