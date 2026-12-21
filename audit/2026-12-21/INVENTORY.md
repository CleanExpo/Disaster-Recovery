# Inventory: Disaster Recovery (21/12/2026)

`docs/journeys/inventory.json` lists every page, API route, form and integration the code shows. The repository tracks
1,007 pages and 108 API routes. Most pages are guides and location pages. This run covers the pages where a person in
trouble hands over their details or signs in. It does not cover the rest, which stay listed as untested in
`docs/journeys/MATRIX.md`.

## Roles in this matrix

| Role | Who | Local status |
| --- | --- | --- |
| visitor | not signed in, asking for contact or a visit | runnable |
| homeowner | the person lodging and following a claim, with or without an account | runnable |
| contractor | applies to join and takes work | not walked in this run |
| operator and admin | staff | not walked in this run |

## Pages, and the journeys that walk them

| Page | Journeys |
| --- | --- |
| `/claim` | J1 |
| `/track/<claim>` | J2 |
| `/contact` | J3 |
| `/schedule` | J4 |
| `/signup`, `/verify-email`, `/login`, `/account` | J5 |
| `/forgot-password`, `/reset-password` | J6 |
| `/`, `/contractor/apply`, `/contractor/login`, `/search` | not walked as a journey: only checked that a tap on a control reaches it and that the words can be read (`layout.spec.ts`) |

## Forms and APIs under test

| Form | API | Goes to |
| --- | --- | --- |
| Lodge a claim | `/api/claims/submit` | `Enquiry`, the compliance ledger, an email to the customer and one to the claims desk |
| Follow a claim | `/api/claims/submit?id=` | the page |
| Contact | `/api/contact/submit` | `Enquiry`, the compliance ledger, an email to the visitor and one to the team |
| Book a visit | `/api/bookings/create` | `Booking`, the compliance ledger, an email to the visitor |
| Open an account, confirm the address | `/api/auth/signup`, `/api/auth/verify-email` | `users`, email |
| Sign in, sign-in session | `/api/auth/login` | session cookie |
| Forgotten password | `/api/auth/forgot-password`, `/api/auth/reset-password` | `users`, email |

## Outside services

| Service | Local status |
| --- | --- |
| Database | a throwaway Postgres 16 on this Mac, with the real schema and the real compliance ledger migration |
| Email | a stand-in on this Mac that keeps messages in memory; nothing real is sent |
| Stripe, finance referral, voice agent, AI, maps | not used; the test site refuses every connection that leaves this Mac |

## Not in this run

The contractor application and portal, staff screens, finance referral, payments, the voice agent, the cost tools, reviews,
search, and the guide and location pages. Nothing in this audit says those work. Known faults in some of them are in
UNI-4218 and UNI-4219.
