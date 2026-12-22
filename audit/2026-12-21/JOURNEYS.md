# Journeys: Disaster Recovery (21/12/2026)

Devices: desktop 1440x900, tablet 768x1024, phone 390x844. Cell id: `<journey>-<role>-<device>-<case>`.

| Journey | Happy | Invalid | Unexpected | Coming back later |
| --- | --- | --- | --- | --- |
| J1 lodge a claim, `/claim` | a double press lodges one claim; every answer is stored; the claim number is shown; the customer and the claims desk get an email | a phone number of "12" is refused in plain words, nothing typed is lost, nothing is stored | in an outage it says the claim was not saved, keeps the answers and works on a second try | covered by J2 |
| J2 follow a claim, `/track/<claim>` | the claim is shown, and only what has happened is ticked | an unknown claim number is explained, with a way forward | a lost connection says so, and "Try again" works | the claim is there on another device, and after a refresh |
| J3 contact us, `/contact` | a double press saves one enquiry as written; it is confirmed; the visitor and the team get an email | as J1 | as J1 | not applicable: an enquiry has no page to come back to |
| J4 book a visit, `/schedule` | a double press makes one request, stored as chosen; the page says "received", not "confirmed" | as J1 | as J1 | not applicable: a request has no page to come back to |
| J5 open an account and sign in | a double press makes one account; the emailed link confirms the address; sign-in opens the account | two different passwords and a wrong password are refused in plain words | an outage says so and keeps the name and email | after signing out, the same sign-in opens the same account |
| J6 reset a forgotten password | the emailed link sets a new password, which signs in; the link works once | an unknown address is told the same as any other and gets no email; a made-up link is refused | an outage is not reported as a sent email | not applicable: the link works once, and the new sign-in is part of the happy case |

"Refused in plain words" means the person can see, without scrolling, what to change.

## Handoffs

Each journey reads its result back from the database after the page says it is done, and reads the emails from the stand-in
mail server. J1, J3 and J4 also check that the compliance ledger holds the record.

Tests: `tests/e2e/journeys/`. How to run them is at the top of `playwright.config.ts` there. CI does not run them. The browser
and the server can reach this machine only.
