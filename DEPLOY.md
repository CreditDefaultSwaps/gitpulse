# GitPulse Deployment Checklist

## Overview
GitPulse is a Next.js 16 app that generates AI standup reports from GitHub commits and delivers them via Telegram. It includes Stripe billing for paid tiers.

---

## 1. Vercel Environment Variables

Configure these in Vercel Dashboard → Project Settings → Environment Variables:

| Variable | Value | Required |
|----------|-------|----------|
| `GITHUB_PAT` | GitHub Personal Access Token (repo scope) | ✅ |
| `ANTHROPIC_API_KEY` | Anthropic API key (Claude for standup generation) | ✅ |
| `TELEGRAM_BOT_TOKEN` | Bot token from @BotFather | ✅ |
| `TELEGRAM_CHAT_ID` | Target chat ID for standup delivery | ✅ |
| `STRIPE_PUBLISHABLE_KEY` | Stripe publishable key (pk_live_*) | ✅ |
| `STRIPE_SECRET_KEY` | Stripe secret key (sk_live_*) | ✅ |
| `STRIPE_WEBHOOK_SECRET` | Webhook endpoint secret from Stripe Dashboard | ✅ |
| `STRIPE_PRICE_ID_DEV` | Stripe Price ID for "Dev" tier | ✅ |
| `STRIPE_PRICE_ID_TEAM` | Stripe Price ID for "Team" tier | ✅ |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL (optional) | ❌ |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon key (optional) | ❌ |

### How to get each:

- **GITHUB_PAT**: GitHub Settings → Developer settings → Personal access tokens → Tokens (classic) → Generate new token → Select `repo` scope
- **ANTHROPIC_API_KEY**: https://console.anthropic.com/ → API keys → Create key
- **TELEGRAM_BOT_TOKEN**: Message @BotFather on Telegram → /newbot → copy token
- **TELEGRAM_CHAT_ID**: Message @userinfobot on Telegram → copy your chat ID
- **Stripe keys**: Stripe Dashboard → Developers → API keys
- **Stripe webhook secret**: Stripe Dashboard → Developers → Webhooks → Add endpoint → `https://your-domain.com/api/stripe/webhook` → Select events: `checkout.session.completed`, `invoice.payment_succeeded`, `customer.subscription.deleted` → Copy signing secret

---

## 2. Stripe Price IDs to Create

Create two products in Stripe Dashboard → Products → Add product:

### Dev Tier ($9/month)
- Name: "GitPulse Dev"
- Price: $9.00 / month
- Recurring
- Copy the Price ID → set as `STRIPE_PRICE_ID_DEV`

### Team Tier ($29/month)
- Name: "GitPulse Team"
- Price: $29.00 / month
- Recurring
- Copy the Price ID → set as `STRIPE_PRICE_ID_TEAM`

---

## 3. Vercel Deploy Steps

1. **Link project** (if not already linked):
   ```bash
   cd /Users/randomdev/.openclaw/workspace/apps/gitpulse/
   vercel link
   ```

2. **Set environment variables** (via dashboard or CLI):
   ```bash
   vercel env add GITHUB_PAT
   vercel env add ANTHROPIC_API_KEY
   # ... repeat for all required vars
   ```

3. **Deploy**:
   ```bash
   vercel --prod
   ```

4. **Configure Stripe webhook endpoint**:
   - URL: `https://<your-vercel-domain>/api/stripe/webhook`
   - Events: `checkout.session.completed`, `invoice.payment_succeeded`, `customer.subscription.deleted`

---

## 4. Test Checklist

### E2E Flow Test
- [ ] Visit landing page (`/`) — loads without errors
- [ ] Click "Get Started" → redirects to Stripe Checkout
- [ ] Complete test payment (use Stripe test card: `4242 4242 4242 4242`)
- [ ] After payment, redirected back to app
- [ ] Visit `/generate` page
- [ ] Enter a GitHub repo URL (e.g., `https://github.com/vercel/next.js`)
- [ ] Click "Generate Standup"
- [ ] Standup report generates successfully
- [ ] Check Telegram — standup message received in configured chat
- [ ] Message includes: repo name, commit summary, key changes, blockers

### API Endpoints Test
- [ ] `GET /api/generate` — returns generated standup JSON
- [ ] `POST /api/deliver` — sends message to Telegram
- [ ] `POST /api/stripe/checkout` — creates Stripe checkout session
- [ ] `POST /api/stripe/portal` — creates customer portal session
- [ ] `POST /api/stripe/webhook` — handles Stripe events (test via Stripe CLI)

### Stripe Webhook Test
```bash
stripe listen --forward-to localhost:3000/api/stripe/webhook
```
Trigger a test event and verify the app handles it correctly.

---

## 5. Post-Deploy Verification

- [ ] Build passes (`npm run build` exits 0)
- [ ] No console errors in browser
- [ ] All API routes respond correctly
- [ ] Stripe billing flow works end-to-end
- [ ] Telegram delivery works
- [ ] Mobile responsive check

---

## Troubleshooting

| Issue | Fix |
|-------|-----|
| Build fails with "Cannot find module" | Run `npm install` |
| Stripe checkout fails | Verify `STRIPE_PUBLISHABLE_KEY` and `STRIPE_SECRET_KEY` match (both live or both test) |
| Telegram not sending | Verify bot token and chat ID; bot must be added to the chat |
| Webhook errors | Ensure `STRIPE_WEBHOOK_SECRET` matches the endpoint secret in Stripe Dashboard |
| Anthropic API errors | Check API key has credits; verify key format starts with `sk-ant-` |
