# UrbanMove — Cloud Native Smart Mobility Platform
### Team 9 · Cloud Computing Spring 2025 · Next.js + PostgreSQL + Prisma + Tailwind

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 14 (App Router) · React 18 |
| Styling | Tailwind CSS · Custom design system |
| Database | PostgreSQL (Aurora on AWS) · Prisma ORM |
| Auth | JWT (jose) · bcrypt · HttpOnly cookies |
| Charts | Recharts |
| Deployment | AWS EKS · Docker · Terraform |

---

## Project Structure

```
urbanmove/
├── app/
│   ├── api/
│   │   ├── auth/login/        # POST login → JWT cookie
│   │   ├── auth/register/     # POST register
│   │   ├── auth/logout/       # POST logout
│   │   ├── vehicles/          # GET fleet vehicles
│   │   ├── analytics/         # GET 24h snapshots
│   │   └── routes/            # GET route recommendations
│   ├── auth/
│   │   ├── login/             # Login page
│   │   └── register/          # Register page
│   └── dashboard/
│       ├── layout.tsx          # Auth-protected shell + sidebar
│       ├── page.tsx            # Overview / KPI dashboard
│       ├── fleet/             # Fleet supervision table
│       ├── map/               # Traffic congestion map
│       ├── analytics/         # 24h charts & pipeline stats
│       └── routes/            # Intelligent routing
├── components/
│   ├── layout/
│   │   ├── Sidebar.tsx
│   │   └── TopBar.tsx
│   └── dashboard/
│       ├── DashboardOverview.tsx
│       ├── FleetView.tsx
│       ├── TrafficMap.tsx
│       ├── AnalyticsView.tsx
│       └── RoutesView.tsx
├── lib/
│   ├── prisma.ts              # Prisma singleton
│   ├── auth.ts                # JWT sign/verify/session
│   └── utils.ts               # Helpers + mock data generators
└── prisma/
    ├── schema.prisma           # All domain models
    └── seed.ts                 # Demo data seeder
```

---

## Quick Start

### 1. Clone & install

```bash
git clone <your-repo>
cd urbanmove
npm install
```

### 2. Environment

```bash
cp .env.example .env
# Edit .env — set DATABASE_URL and JWT_SECRET
```

### 3. Database

```bash
# Start local PostgreSQL (or point to Aurora)
npm run db:generate      # Generate Prisma client
npm run db:push          # Push schema to DB
npm run db:seed          # Seed demo data
```

### 4. Run

```bash
npm run dev
# → http://localhost:3000
```

**Demo login:** `admin@urbanmove.io` / `password123`

---

## Pages

| Route | Description |
|---|---|
| `/auth/login` | Sign in with JWT auth |
| `/auth/register` | Create account |
| `/dashboard` | KPI overview: vehicles, speed, congestion, events |
| `/dashboard/fleet` | Live fleet supervision table with status filters |
| `/dashboard/map` | Traffic congestion map with animated vehicle positions |
| `/dashboard/analytics` | 24h time-series charts · event stream volume |
| `/dashboard/routes` | Intelligent route recommendations |

---

## AWS Deployment (EKS)

### Dockerfile

```dockerfile
FROM node:20-alpine AS base
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production

FROM base AS build
RUN npm ci
COPY . .
RUN npx prisma generate
RUN npm run build

FROM base AS runtime
COPY --from=build /app/.next ./.next
COPY --from=build /app/public ./public
COPY --from=build /app/node_modules ./node_modules
EXPOSE 3000
CMD ["npm", "start"]
```

### Kubernetes (EKS)

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: urbanmove-web
spec:
  replicas: 3
  selector:
    matchLabels:
      app: urbanmove-web
  template:
    spec:
      containers:
      - name: web
        image: <ecr-repo>/urbanmove:latest
        ports:
        - containerPort: 3000
        env:
        - name: DATABASE_URL
          valueFrom:
            secretKeyRef:
              name: urbanmove-secrets
              key: database-url
        - name: JWT_SECRET
          valueFrom:
            secretKeyRef:
              name: urbanmove-secrets
              key: jwt-secret
```

---

## Architecture Alignment

| Requirement | Implementation |
|---|---|
| Real-time ingestion | API routes consume from Kinesis (mock in dev) |
| User service + API | Next.js API routes + JWT auth |
| Persistent storage | PostgreSQL via Prisma (Aurora on AWS) |
| Analytics | Recharts dashboards from snapshot data |
| Auth + authz | bcrypt + JWT + role-based (ADMIN/OPERATOR/USER) |
| Monitoring | CloudWatch + Grafana (linked in sidebar) |
| Containerized | Docker + EKS deployment ready |
| IaC | Terraform / CDK compatible |
| Security | HttpOnly cookies · KMS secrets · WAF at edge |

---

## Team 9

- ArunKumar Jayaprakash Narayanan  
- Isabel Lourdessamy  
- NavinVenkat Venkatesan  
- Swetha Elango
