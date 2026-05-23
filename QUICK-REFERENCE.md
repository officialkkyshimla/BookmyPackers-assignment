# 🎯 QUICK REFERENCE CARD

## Setup (Copy & Paste)

```bash
# 1. Install
npm install

# 2. Configure .env.local
MONGODB_URI=mongodb://localhost:27017/prowider_leads
NODE_ENV=development

# 3. Start
npm run dev

# 4. Visit http://localhost:3000/test-tools
# 5. Click "Initialize Database"

# 6. Done! ✓
```

---

## URLs

| Route | Purpose |
|-------|---------|
| `/` | Home |
| `/request-service` | Submit lead |
| `/dashboard` | View leads |
| `/test-tools` | Testing |

---

## Test Lead

**Phone**: 9999999999
**Service**: Service 1
**Result**: Assigned to 3 providers

---

## API Endpoints

```
POST   /api/leads                      Create lead
GET    /api/leads                      Get leads
GET    /api/dashboard/[id]             Provider dashboard
POST   /api/webhook/payment-confirm    Reset quota
POST   /api/test-tools/init            Initialize
POST   /api/test-tools/generate-leads  Generate leads
```

---

## Rules

**Mandatory**: S1→P1, S2→P5, S3→P1,P4
**Quota**: 10 leads/month per provider
**Assignment**: Exactly 3 per lead
**Duplicate**: Same phone+service = ERROR

---

## Deploy to Vercel

```bash
git push
# Vercel auto-deploys from GitHub
```

---

## Documentation

| File | For |
|------|-----|
| QUICKSTART | Getting started |
| README | Complete guide |
| API | Endpoint details |
| DEPLOYMENT | Deploy to production |
| IMPLEMENTATION | Technical deep dive |

---

## Troubleshooting

| Issue | Fix |
|-------|-----|
| Connection error | Check .env.local |
| No providers | Run init in test-tools |
| Duplicate error | Use different phone or service |
| Slow updates | Wait for auto-refresh |

---

## Commands

```bash
npm install       # Install deps
npm run dev       # Start dev
npm run build     # Build prod
npm start         # Start prod
```

---

## Database Collections

1. Services (3)
2. Providers (8)
3. Leads (customer enquiries)
4. LeadAssignments (many-to-many)
5. AllocationState (fair distribution)
6. WebhookLog (idempotency)

---

## Features

✅ Duplicate prevention
✅ Fair distribution
✅ Real-time dashboard
✅ Webhook idempotency
✅ Testing tools
✅ Production ready

---

**Start**: npm run dev
**Deploy**: See DEPLOYMENT.md
**Help**: See MASTER-INDEX.md
