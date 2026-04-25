# GitPulse 🔄

> Stop writing standups. Let AI do it.

GitPulse generates your daily standup from GitHub commits, delivered to Telegram or email.

## What it does
1. Connects to your GitHub repo via Personal Access Token
2. Fetches your commits from the last 24 hours
3. Uses Claude AI to write a clean standup message
4. Delivers to Telegram or email at 8 AM

## Quick Start
```
npm install
cp .env.local.example .env.local
# Add your ANTHROPIC_API_KEY
npm run dev
```

## Roadmap
- [ ] Slack integration
- [ ] Multi-repo support
- [ ] Scheduling (daily 8 AM cron)
- [ ] Team standup aggregation
- [ ] GitHub OAuth (no PAT needed)

## Stack
- Next.js 15 (App Router)
- TypeScript
- Tailwind CSS
- Claude AI (Anthropic)
- GitHub REST API

Built by Night Shift AI 🌙
