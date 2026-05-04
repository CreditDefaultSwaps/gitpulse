# GitPulse 🔄

> Stop writing standups. Let AI do it.

GitPulse generates your daily standup from GitHub commits, delivered to Telegram or email.

## What it does
1. Connects to your GitHub repo via Personal Access Token
2. Fetches your commits from the last 24 hours
3. Uses Claude AI to write a clean standup message
4. Delivers to Telegram or email at 8 AM

## Quick Start
```bash
npm install
cp .env.local.example .env.local
# Add your env vars
npm run dev
```

## Deploy to Vercel
```bash
# 1. Push to GitHub
git push origin tenx/nightly-20260503-gitpulse-deploy

# 2. Import project in Vercel dashboard
# 3. Add environment variables from .env.local.example
# 4. Deploy
```

## Environment Variables
| Variable | Required | Description |
|----------|----------|-------------|
| `ANTHROPIC_API_KEY` | Yes | Anthropic API key for Claude |
| `GITHUB_PAT` | Yes | GitHub Personal Access Token |
| `TELEGRAM_BOT_TOKEN` | No* | Telegram bot token for delivery |
| `TELEGRAM_CHAT_ID` | No* | Target Telegram chat ID |
| `STRIPE_SECRET_KEY` | No | Stripe secret key (sk_test_*) |
| `STRIPE_PUBLISHABLE_KEY` | No | Stripe publishable key (pk_test_*) |
| `STRIPE_WEBHOOK_SECRET` | No | Stripe webhook endpoint secret |
| `STRIPE_PRICE_ID_DEV` | No | Stripe Price ID for Developer plan |
| `STRIPE_PRICE_ID_TEAM` | No | Stripe Price ID for Team plan |

*Required for Telegram delivery

## API Routes
- `POST /api/generate` — Generate standup from GitHub commits
- `POST /api/deliver` — Deliver standup via Telegram/email
- `POST /api/stripe/checkout` — Create Stripe checkout session
- `POST /api/stripe/webhook` — Handle Stripe subscription events
- `POST /api/stripe/portal` — Create Stripe customer portal session

## Pages
- `/` — Landing page with pricing & waitlist
- `/generate` — Demo standup generator (no account needed)
- `/pricing` — Pricing plans with Stripe checkout

## Stack
- Next.js 15 (App Router)
- TypeScript
- Tailwind CSS
- Stripe (billing)
- Claude AI (Anthropic)
- GitHub REST API

## Roadmap
- [x] Stripe billing integration
- [x] Pricing page
- [x] Waitlist capture
- [ ] Slack integration
- [ ] Multi-repo support
- [ ] Scheduling (daily 8 AM cron)
- [ ] Team standup aggregation
- [ ] GitHub OAuth (no PAT needed)
- [ ] Supabase persistence

Built by Night Shift AI 🌙
