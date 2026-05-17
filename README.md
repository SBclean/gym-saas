# Gym SaaS — NestJS Clean Architecture

## Setup

```bash
npm install
cp .env.example .env
# Edit .env with your PostgreSQL connection string

npx prisma generate        # generate Prisma client from schema
npx prisma migrate dev     # run migrations (creates tables)
npm run start:dev          # start with hot reload
```

## Test the ValidateEntry use case

```bash
# Scan a barcode (simulates the door scanner)
curl -X POST http://localhost:3000/api/v1/access/scan \
  -H "Content-Type: application/json" \
  -d '{ "barcodeCode": "GYM-00000001" }'

# Manual check-in by front desk
curl -X POST http://localhost:3000/api/v1/access/scan \
  -H "Content-Type: application/json" \
  -d '{ "barcodeCode": "GYM-00000001", "method": "manual" }'
```

## Clean Architecture layers (matches diagram)

```
src/
├── shared/
│   └── infrastructure/
│       ├── prisma.service.ts      # Frameworks & Drivers
│       └── prisma.module.ts
│
└── modules/
    └── access/
        ├── domain/
        │   ├── entities/
        │   │   ├── access-result.entity.ts   # Enterprise Business Rules
        │   │   ├── check-in.entity.ts        # Enterprise Business Rules
        │   │   └── denial-reason.enum.ts     # Enterprise Business Rules
        │   └── interfaces/
        │       └── access.repository.interface.ts  # Data Access Interface (Step 3)
        │
        ├── application/
        │   ├── use-cases/
        │   │   └── validate-entry.use-case.ts  # Use Case Interactor (Step 5/6)
        │   └── dtos/
        │       └── validate-entry.dto.ts        # Input Data + Output Data (Step 2/6)
        │
        └── infrastructure/
            ├── repositories/
            │   └── prisma-access.repository.ts  # Data Access (Step 4)
            └── controllers/
                └── access.controller.ts          # Controller + Presenter (Step 1/7)
```

## Next modules to build (same pattern)
- MembershipModule → RegisterContact, PurchaseMembership, ActivateMembership
- TenantsModule → OnboardGym, ConfigureMembershipPlan
- PaymentsModule → HandleWebhook, IssueRefund
- WaiversModule → SignWaiver, CheckWaiverStatus
