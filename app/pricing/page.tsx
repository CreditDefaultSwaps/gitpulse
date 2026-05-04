"use client";

import { useState } from "react";
import Link from "next/link";

interface PricingPlan {
  name: string;
  tier: string;
  price: string;
  period: string;
  description: string;
  features: string[];
  cta: string;
  ctaAction: "waitlist" | "checkout" | "contact";
  priceId?: string;
  highlighted?: boolean;
}

const PLANS: PricingPlan[] = [
  {
    name: "Developer",
    tier: "dev",
    price: "$12",
    period: "/ dev / month",
    description: "For solo developers who want their standups automated.",
    features: [
      "Unlimited GitHub repos",
      "Telegram + Email delivery",
      "Daily 8 AM standup generation",
      "Claude AI powered",
      "7-day history",
    ],
    cta: "Start Free Trial",
    ctaAction: "checkout",
    priceId: process.env.NEXT_PUBLIC_STRIPE_PRICE_ID_DEV,
  },
  {
    name: "Team",
    tier: "team",
    price: "$49",
    period: "/ month",
    description: "For teams who want aggregated standups and Slack integration.",
    features: [
      "Everything in Developer",
      "Slack + Discord delivery",
      "Team standup aggregation",
      "Admin dashboard",
      "Priority support",
      "30-day history",
    ],
    cta: "Start Free Trial",
    ctaAction: "checkout",
    priceId: process.env.NEXT_PUBLIC_STRIPE_PRICE_ID_TEAM,
    highlighted: true,
  },
  {
    name: "Enterprise",
    tier: "enterprise",
    price: "Custom",
    period: "",
    description: "For orgs with custom needs, SSO, and dedicated support.",
    features: [
      "Everything in Team",
      "SSO / SAML",
      "Custom integrations",
      "Dedicated account manager",
      "SLA guarantee",
      "Unlimited history",
    ],
    cta: "Contact Sales",
    ctaAction: "contact",
  },
];

export default function PricingPage() {
  const [loadingTier, setLoadingTier] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [waitlistSubmitted, setWaitlistSubmitted] = useState(false);

  async function handleCheckout(priceId: string | undefined) {
    if (!priceId) {
      alert("Stripe is not configured yet. Join the waitlist below!");
      return;
    }
    setLoadingTier("checkout");
    try {
      const res = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ price_id: priceId }),
      });
      const data = await res.json();
      if (data.url) {
        window.location.href = data.url;
      } else {
        alert(data.error ?? "Checkout failed.");
        setLoadingTier(null);
      }
    } catch {
      alert("Something went wrong. Try again.");
      setLoadingTier(null);
    }
  }

  async function handleWaitlist(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    // Store in localStorage for MVP; Supabase later
    const existing = JSON.parse(localStorage.getItem("gitpulse_waitlist") ?? "[]");
    existing.push({ email, joinedAt: new Date().toISOString() });
    localStorage.setItem("gitpulse_waitlist", JSON.stringify(existing));
    setWaitlistSubmitted(true);
    setEmail("");
  }

  return (
    <main className="bg-black text-white min-h-screen">
      {/* Nav */}
      <nav className="border-b border-white/10 px-6 py-4">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <Link
            href="/"
            className="text-violet-400 font-bold text-xl tracking-tight"
          >
            GitPulse
          </Link>
          <div className="flex items-center gap-6">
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
      <section className="max-w-5xl mx-auto px-6 pt-20 pb-12 text-center">
        <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-4">
          Simple Pricing
        </h1>
        <p className="text-lg text-white/60 max-w-xl mx-auto">
          Pay per developer. No hidden fees. Cancel anytime.
        </p>
      </section>

      {/* Pricing Cards */}
      <section className="max-w-5xl mx-auto px-6 pb-20">
        <div className="grid md:grid-cols-3 gap-6">
          {PLANS.map((plan) => (
            <div
              key={plan.tier}
              className={`rounded-xl p-8 flex flex-col ${
                plan.highlighted
                  ? "bg-violet-600/10 border-2 border-violet-500/50 relative"
                  : "bg-white/5 border border-white/10"
              }`}
            >
              {plan.highlighted && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-violet-500 text-white text-xs font-bold px-3 py-1 rounded-full">
                  MOST POPULAR
                </div>
              )}
              <div
                className={`text-sm font-medium uppercase tracking-wider mb-2 ${
                  plan.highlighted ? "text-violet-400" : "text-white/50"
                }`}
              >
                {plan.name}
              </div>
              <div className="text-4xl font-bold mb-1">{plan.price}</div>
              <div className="text-white/40 text-sm mb-6">{plan.period}</div>
              <p className="text-white/60 text-sm mb-8">{plan.description}</p>
              <ul className="space-y-3 text-sm text-white/70 mb-8 flex-1">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-center gap-2">
                    <span className="text-violet-400">✓</span> {f}
                  </li>
                ))}
              </ul>
              {plan.ctaAction === "checkout" && (
                <button
                  onClick={() => handleCheckout(plan.priceId)}
                  disabled={loadingTier === "checkout"}
                  className={`block text-center w-full font-semibold px-6 py-3 rounded-lg transition-colors ${
                    plan.highlighted
                      ? "bg-violet-600 hover:bg-violet-500 text-white disabled:opacity-50"
                      : "border border-white/20 hover:border-violet-500 text-white disabled:opacity-50"
                  }`}
                >
                  {loadingTier === "checkout" ? "Redirecting..." : plan.cta}
                </button>
              )}
              {plan.ctaAction === "contact" && (
                <a
                  href="mailto:hello@gitpulse.dev?subject=Enterprise%20Inquiry"
                  className="block text-center w-full border border-white/20 hover:border-violet-500 text-white font-semibold px-6 py-3 rounded-lg transition-colors"
                >
                  {plan.cta}
                </a>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Waitlist */}
      <section id="waitlist" className="border-t border-white/10 py-20 bg-white/[0.02]">
        <div className="max-w-xl mx-auto px-6 text-center">
          <h2 className="text-2xl font-bold mb-3">
            Not ready to buy?
          </h2>
          <p className="text-white/60 mb-8">
            Join the waitlist and get early access + 50% off your first 3 months.
          </p>
          {waitlistSubmitted ? (
            <div className="p-4 rounded-lg border border-green-500/30 bg-green-500/10 text-green-400 text-sm">
              🎉 You&apos;re on the list! We&apos;ll email you when we launch.
            </div>
          ) : (
            <form onSubmit={handleWaitlist} className="flex gap-3">
              <input
                type="email"
                required
                placeholder="you@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="flex-1 bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white placeholder-white/25 focus:outline-none focus:border-violet-500 transition-colors"
              />
              <button
                type="submit"
                className="bg-violet-600 hover:bg-violet-500 text-white font-semibold px-6 py-3 rounded-lg transition-colors whitespace-nowrap"
              >
                Join Waitlist
              </button>
            </form>
          )}
          <p className="text-white/30 text-xs mt-4">
            No spam. Unsubscribe anytime.
          </p>
        </div>
      </section>

      {/* FAQ */}
      <section className="border-t border-white/10 py-20">
        <div className="max-w-2xl mx-auto px-6">
          <h2 className="text-2xl font-bold text-center mb-10">FAQ</h2>
          <div className="space-y-6">
            {[
              {
                q: "Do I need a GitHub OAuth app?",
                a: "Nope. GitPulse uses a Personal Access Token (PAT) — one copy-paste and you're connected.",
              },
              {
                q: "What time are standups delivered?",
                a: "8 AM in your local timezone by default. You can customize this in settings.",
              },
              {
                q: "Can I cancel anytime?",
                a: "Yes. Cancel from the billing portal — no questions asked.",
              },
              {
                q: "Is my code read by AI?",
                a: "Only commit messages are sent to Claude. Your actual code never leaves GitHub.",
              },
            ].map((faq) => (
              <div key={faq.q}>
                <h3 className="font-semibold mb-1">{faq.q}</h3>
                <p className="text-white/60 text-sm">{faq.a}</p>
              </div>
            ))}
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
