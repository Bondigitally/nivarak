# Nivarak API simplification proposal

> Status: **Proposal only — no runtime code or routes changed**  
> Scope: pre-production redesign of the HTTP API and module boundaries

## Executive decision

Nivarak currently declares **65 module route handlers across 15 feature modules**, plus two infrastructure health routes. This proposal recommends an aggressive but domain-led simplification:

- Reduce feature modules from **15 to 8**.
- Target approximately **55 module route handlers**, plus two health routes (**57 total declared handlers**).
- Prefer resource-oriented routes and query parameters for alternate read views.
- Keep distinct business commands explicit when they have different authorization, lifecycle, audit, or side-effect semantics.
- Treat authorization and clinical/payment data integrity as release blockers, not optional cleanup.

The target is a design objective, not a mandate to hit a number. If a route is independently meaningful or safer as an explicit command, retain it even if the count is higher.

## Why simplify

The current structure has useful domain separation, but some modules are too small to justify independent top-level boundaries, while some read endpoints duplicate collection behavior. The goal is to reduce conceptual surface area without creating a generic endpoint that accepts arbitrary actions.

Current counts are based on the route declarations reviewed. Proposed counts are estimates and must be confirmed against the complete route tree, frontend call sites, generated API contract, and integration tests before implementation.

## Proposed module structure: 15 → 8

| Proposed module | Existing modules absorbed | Responsibility |
|---|---|---|
| identity | auth | Authentication, sessions, identity and role context |
| care | patients, tasks, alerts, bookings | Patient/caregiver relationships and day-to-day care coordination |
| clinical | encounters, vitals | Clinical encounters, observations and longitudinal records |
| assessment | scoring, iasp-sessions, iasp-report | IAS-P workflows, scoring and report generation |
| records | documents | Patient document metadata, upload and download lifecycle |
| commerce | payments | Payment orders, verification, webhooks and reconciliation |
| communications | notifications, contact | User notifications and inbound contact requests |
| platform | dashboard, audit | Dashboard read models, audit access and operational endpoints |

### Module-boundary rules

1. A module owns its routes, input schemas, application services and domain policies.
2. Modules may call another module's exported application service, not its private database tables or repository implementation.
3. Cross-module workflows must have one clearly identified orchestrator.
4. Shared infrastructure (database, logging, errors, event bus and auth primitives) stays under shared/platform infrastructure; it must not become a miscellaneous business module.
5. Do not merge modules solely because they have one route. Contact and bookings may remain separate subdomains inside communications and care.
6. Keep IASP guest sessions separate from authenticated patient clinical assessments at the domain/service level, even if both live under assessment.

The proposed eight modules are organizational boundaries, not a requirement to collapse all source files into eight files.

## Proposed route simplification

### 1. Patients and caregiver relationships

Retain the patient resource and its distinct summary read model.

    POST   /patients
    GET    /patients
    GET    /patients/:patientId
    PATCH  /patients/:patientId
    GET    /patients/:patientId/summary
    GET    /patients/:patientId/caregivers
    PUT    /patients/:patientId/caregivers/:userId
    DELETE /patients/:patientId/caregivers/:userId

Use PUT for an idempotent caregiver relationship upsert. Define whether an existing relationship is reactivated or rejected. Enforce patient access and relationship scopes on every operation.

The current patient update route is PUT; migrate to PATCH only if it is a partial update. If it is a full replacement, keep PUT.

### 2. Tasks

Replace separate assign/complete/escalate/cancel routes with one carefully validated transition surface only if all operations can share a safe authorization and audit contract.

    POST   /tasks
    GET    /tasks
    GET    /tasks/:taskId
    PATCH  /tasks/:taskId

Example request bodies:

    { "assignedTo": "user-id" }

    { "transition": "complete", "completionNote": "Visit completed" }

    { "transition": "escalate", "reason": "No response within SLA" }

Do not accept arbitrary status assignment. Use a discriminated request schema and a server-owned transition graph. Assignment, completion, escalation and cancellation must retain actor-specific permission checks, audit records, timestamps, concurrency controls and domain events. If the shared PATCH contract becomes ambiguous, keep explicit command routes instead; clarity is more important than reducing four handlers to one.

### 3. Alerts

Consolidate acknowledge and resolve into a validated partial update:

    GET    /alerts
    GET    /alerts/:alertId
    PATCH  /alerts/:alertId
    GET    /patients/:patientId/alert-rules
    POST   /patients/:patientId/alert-rules

Only permit documented transitions. Record the acting user and timestamps. Alert-rule configuration remains a distinct resource and must be authorized independently.

If the patient-scoped alert collection is retained as a convenience route, document it as an alias of the filtered global collection and ensure both paths use the same authorization/query implementation. Prefer one canonical route to avoid duplicated behavior.

### 4. Vitals

Use query parameters for the latest view rather than a separate latest route:

    POST   /patients/:patientId/vitals
    GET    /patients/:patientId/vitals
    DELETE /patients/:patientId/vitals/:vitalId

Examples:

    GET /patients/:patientId/vitals?view=latest
    GET /patients/:patientId/vitals?parameter=heart_rate&from=...&to=...
    GET /patients/:patientId/vitals?parameter=heart_rate&groupBy=weekly

Preserve the current latest behavior: it returns the latest observation for each parameter, not just one record. Define and validate supported grouping values. Consider soft deletion semantics and audit requirements before retaining HTTP DELETE.

### 5. Scoring and assessments

Make the persistent clinical assessment resource explicit and remove the dedicated latest route in favor of collection filtering:

    POST /score-calculations
    POST /patients/:patientId/assessments
    GET  /patients/:patientId/assessments
    GET  /patients/:patientId/assessments/:assessmentId

Example:

    GET /patients/:patientId/assessments?sort=-assessedAt&limit=1

Keep dry-run calculation separate from persisted assessment creation. Recalculate all authoritative scores server-side. Never trust client-submitted raw scores, risk bands or recommended pathways.

IAS-P guest sessions remain a distinct workflow under the assessment module:

    POST  /iasp/sessions
    GET   /iasp/sessions/:sessionId
    PATCH /iasp/sessions/:sessionId
    POST  /iasp/sessions/:sessionId/complete
    POST  /iasp/sessions/:sessionId/abandon
    GET   /iasp/sessions/:sessionId/report

Do not merge complete/abandon into generic PATCH. These operations have distinct state transitions and security implications.

### 6. Dashboards

Prefer one dashboard endpoint when the active role/context is explicit and unambiguous:

    GET /dashboard

Resolve the dashboard from an authorized active role or an explicit, validated context. Do not silently select a role when a user has multiple roles. If the product supports role switching, make the selected context part of the authenticated session or request contract.

If role-specific dashboard responses have materially different permissions or contracts, retaining separate routes is acceptable. This proposal's route target assumes a single canonical route.

### 7. Documents

Retain the multi-step document lifecycle. Do not collapse binary upload, metadata registration and download authorization into one opaque operation.

    POST   /patients/:patientId/documents/upload-url
    POST   /patients/:patientId/documents
    GET    /patients/:patientId/documents
    GET    /patients/:patientId/documents/:documentId
    GET    /patients/:patientId/documents/:documentId/download-url
    DELETE /patients/:patientId/documents/:documentId

Use server-generated upload identifiers and verify that the uploaded object matches the patient, expected storage key, MIME type, size and upload intent before creating a document record. Download URLs must be short-lived and issued only after authorization.

### 8. Payments

Keep the provider lifecycle explicit:

    POST /payments/iasp-report-orders
    GET  /payments/iasp-report-orders/:orderId
    POST /payments/iasp-report-orders/:orderId/verify
    POST /webhooks/razorpay

A payment status read may be represented by the order resource. The webhook is a separate provider integration boundary. Preserve signature verification, idempotent event processing, amount/currency checks, reconciliation and server-side entitlement checks.

Do not allow a browser redirect or client assertion to unlock a report.

### 9. Notifications, contact and bookings

Notifications:

    GET   /notifications
    PATCH /notifications/:notificationId
    POST  /notifications/read-all

The PATCH schema should only permit supported notification state changes, such as marking a notification read.

Contact and booking submissions can live under their respective domain subfolders in the proposed modules. Do not combine their payloads into a generic /requests endpoint merely to save a route.

## Indicative route-count target

| Area | Current handlers | Target handlers | Notes |
|---|---:|---:|---|
| Patients and caregivers | 8 | 8 | Keep resource operations |
| Tasks | 7 | 4 | Consolidate four task commands into validated PATCH |
| Alerts | 7 | 5 | Consolidate two transitions; remove duplicate patient alert list if equivalent |
| Documents | 6 | 6 | Preserve upload/download lifecycle |
| IASP sessions | 6 | 6 | Preserve explicit workflow |
| Encounters | 5 | 5 | Keep clinical lifecycle explicit |
| Vitals | 5 | 4 | Fold latest into collection query |
| Scoring | 5 | 4 | Fold latest into collection query |
| Payments | 4 | 4 | Keep provider operations |
| Dashboard | 4 | 1 | Only with explicit active role context |
| Notifications | 3 | 3 | Keep |
| Auth | 2 | 2 | Keep |
| Audit | 1 | 1 | Keep |
| Bookings | 1 | 1 | Keep |
| Contact | 1 | 1 | Keep |
| **Feature total** | **65** | **55** | **10 fewer module handlers** |
| Health checks | 2 | 2 | Infrastructure, not feature endpoints |
| **Total** | **67** | **57** | Indicative target |

The table is a planning estimate. The exact final count depends on whether the patient-scoped alert list is truly redundant, whether role-specific dashboards can safely share a route, and whether task transitions can share a PATCH contract. Do not delete a route until frontend usage and authorization behavior are mapped.

## Non-negotiable security and integrity work

Endpoint consolidation must not weaken authorization. The following issues must be resolved before release.

### Object-level authorization

- Scope task list, get and mutation queries to the caller's authorized patient and care-team relationships.
- Scope alert list, get, acknowledge and resolve operations to authorized patients.
- Enforce patient access on caregiver listing, linking and unlinking.
- Enforce caregiver accessScope values instead of checking only whether an active caregiver link exists.
- Ensure every route that accepts a resource ID performs object-level authorization after resolving the resource.
- Test cross-patient ID substitution for every read and mutation route.

### Function-level authorization

- Define a route-to-permission matrix for every mutation.
- Distinguish role membership from permission to perform a specific action.
- Protect public scoring calculation explicitly with rate limiting and abuse controls, or require authentication if it is not intended to be public.
- Ensure administrative and coordinator capabilities are not implicitly granted to ordinary clinicians or caregivers.

### Transactional integrity

- Wrap encounter creation and all child-record inserts in one database transaction.
- Wrap encounter amendment, original-record state change and replacement child inserts in one transaction.
- Use conditional updates or row locking for task, alert, encounter, assessment and payment state transitions.
- Ensure domain events are emitted only after the transaction commits. Prefer a transactional outbox where event loss would affect care workflows or financial state.

### Data handling

- Validate pagination with a shared schema and a hard maximum page size.
- Standardize error response shape and avoid leaking internal exception details.
- Keep sensitive health and contact data out of routine logs.
- Define retention, deletion, consent and access policies for guest IASP sessions and uploaded documents.
- Audit access to sensitive patient records, not just mutations.

## API conventions

| Concern | Standard |
|---|---|
| Base path | /api/v1 |
| Resource names | Plural nouns |
| Partial update | PATCH |
| Full replacement | PUT |
| Creation | POST |
| Collection reads | GET with validated filters |
| Pagination | Consistent page, limit, total, data contract or cursor pagination |
| Errors | Stable machine-readable code, message and request/correlation ID |
| Validation | Zod schemas at the HTTP boundary |
| Authorization | Central policy primitives plus object-level checks |
| Idempotency | Required for retry-prone creation/payment operations |
| Observability | Request ID, structured logs and latency/error metrics |
| API contract | OpenAPI generated from or kept in sync with route schemas |

Avoid using POST for ordinary state updates unless the operation is explicitly modelled as a command. Avoid generic endpoints such as /execute, /action or /manage.

## Migration plan

### Phase 0 — Inventory and contract freeze

- Generate an authoritative route inventory from Hono's registered route tree.
- Search all frontend, mobile and integration clients for current route usage.
- Record request/response schemas, status codes, permissions and side effects for every route.
- Publish the current OpenAPI document as the baseline.
- Mark routes as canonical, alias, deprecated or internal.

### Phase 1 — Security and integrity

- Fix object-level authorization and caregiver access scopes.
- Add real middleware/route integration tests (do not test only a copied implementation of policy logic).
- Add database transactions for clinical writes.
- Add concurrency and idempotency tests for stateful workflows.

### Phase 2 — Introduce canonical routes

- Add the new collection filters and canonical resource routes.
- Share service and policy implementations between old and new routes.
- Keep old routes as thin compatibility adapters temporarily.
- Add contract tests proving equivalent behavior and authorization.

### Phase 3 — Migrate clients

- Move frontend and other consumers to canonical routes.
- Add deprecation telemetry and measure old-route usage.
- Remove old routes only after all known clients have migrated.

### Phase 4 — Remove duplication

- Delete deprecated route adapters and unused schemas.
- Remove duplicate query implementations.
- Update OpenAPI, API documentation and examples.
- Re-run the complete route, authorization, lifecycle and integration test suites.

## Acceptance criteria

- [ ] Feature modules reduced from 15 to 8 without merging unrelated domain logic.
- [ ] Final route inventory is generated from the registered Hono route tree.
- [ ] Target is approximately 55 feature handlers plus two health handlers; exceptions are documented.
- [ ] Every route has an explicit authentication/public-access decision.
- [ ] Every patient-scoped read and mutation has object-level authorization.
- [ ] Caregiver access scopes are enforced.
- [ ] Every state-changing operation has a documented transition policy.
- [ ] Clinical parent/child writes are transactional.
- [ ] Payment order creation, verification and webhook processing are idempotent and tested.
- [ ] OpenAPI matches actual runtime behavior.
- [ ] Frontend and integration clients use canonical routes.
- [ ] No existing capability is removed without a replacement and a client migration.
- [ ] Full unit, integration and authorization test suites pass.

## Out of scope

This proposal does not:

- Convert the modular monolith into microservices.
- Change the database schema or delete tables.
- Remove business capabilities.
- Merge guest IASP sessions with authenticated clinical assessments.
- Replace explicit clinical/payment lifecycle commands with unrestricted generic CRUD.
- Claim production readiness based on endpoint count alone.

## Final recommendation

Approve the direction of **8 domain modules and an indicative 57 declared route handlers including health checks**, subject to the security and migration gates above.

The desired simplification is a smaller, more coherent contract — not the smallest possible integer. A route that protects a distinct clinical, financial or care workflow is justified. A route that only duplicates a collection query or exposes the same transition through multiple interfaces should be consolidated.
