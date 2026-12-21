# Full journey audit: Disaster Recovery, local run (21/12/2026)

Skill: `full-journey-audit` (`~/.claude/skills/full-journey-audit`). Linear: UNI-4216 (parent UNI-4148).
Only `matrix.py` may say LIVE AND PROVEN; a local run never can. Results below are from the tool output of this run.

## Step 0

| Item | Value |
| --- | --- |
| **Metric** | Matrix cells proven by both auditors, out of the cells required (`matrix.py`, `matrix.json`). |
| **Baseline** | 0 proven by both. On main at `ed401e21`, the first version of Claude's journeys passed 10 of 54. |
| **Target** | 60 of 60 passed by both auditors locally, then all of them proven on the deployed commit in production. |
| **Gate 1** | The skill's self-tests, plus a control: the journeys must fail on the old pages. They did, 44 of 54. |
| **Budget** | One Claude lane and one Codex lane, local only, inside 175-minute queue jobs. No real emails, payments, AI calls or customer data. |

Product metric moved: none yet. Real enquiries can only change after a merge.

## Result

`matrix.py` on `matrix.json`:

```
cells 60 | proven 60 | blocked 0 | problems 1
NOT LIVE: environment is 'local', not production
NOT PROVEN
```

60 of 60 cells passed by both auditors, from 0. The remaining problem is that this was a local run. The cells were walked on
`1eb409ab`, the last code commit. The two auditors disagreed along the way (30 cells in the first two rounds, 6 in the fourth), and Codex
was right each time (`disagreements.md`).

Other checks on `1eb409ab`: type-check and lint clean, unit tests 1,112 passed and 2 skipped, and 120 browser checks passed
(Claude's journeys, plus the words on ten pages measured for readability, at three sizes).

What was real in this run: the production build, a real Postgres 16, the real API and a real browser at three sizes. What was
a stand-in: the email provider.

## Defects found and fixed

| Ticket | Sev | What a person saw | Status |
| --- | --- | --- | --- |
| UNI-4222 | P0 | On a phone the contact page was covered by a red and blue block, and every tap landed on "Submit Emergency Request". Seen on the live site too, with a read-only page load. | fixed |
| UNI-4217 | P0 | The contact and booking forms refused every real Australian phone number, because of a stray space in the server's phone pattern. | fixed |
| UNI-4223 | P1 | Claims, enquiries and bookings left no entry in the compliance ledger: their ids are not in the form its column takes. | fixed |
| UNI-4225 | P1 | The booking page showed made-up free times, sent fields the server did not know and could show success without a saved booking. | fixed |
| UNI-4225 | P1 | The claim form dropped answers it had asked for (property type, damage date, hazards, insurance details), and nobody at Disaster Recovery was told of a new claim. | fixed |
| UNI-4225 | P1 | "Forgot password" said an email was sent, but none was. | fixed |
| UNI-4225 | P2 | A double press could send a form twice. Messages could be off the screen, or hold server words. The tracking page counted down to a call nobody had promised. | fixed |
| UNI-4225 | P2 | On a phone, the "show password" button lay over the whole password box. | fixed |
| UNI-4226 | P1 | On a computer the contact form was white text on a white page. On a phone the account menu was black on black. An insurer's name typed on the booking form could not be seen. | fixed |
| UNI-4226 | P1 | The tracking page and an emergency booking showed steps as done or confirmed before anyone had agreed to them. | fixed |
| UNI-4226 | P1 | The four agreements a claim asks for, and the damage range on a booking, were dropped. | fixed |
| UNI-4226 | P1 | A claim could show the details of another of the same person's incidents. | fixed |
| UNI-4226 | P2 | When a list could not be read, the account page said "No claims yet". One incident could be listed twice. A booking could be made for a time already past. | fixed |
| UNI-4226 | P2 | The button that starts another request on the contact page was green on near-black. | fixed |
| UNI-4216 | P1 | A booking could be saved for a time that does not exist (30 February, or the hour daylight saving skips). An odd damage estimate became an unrelated dollar amount. | fixed |
| UNI-4216 | P1 | The booking receipt could show a different time from the one saved, if the person went back while it was sending. | fixed |
| UNI-4216 | P1 | Insurance answers were sent and saved after the person had unticked insurance. | fixed |
| UNI-4216 | P1 | "Password updated" showed for anyone who opened that address, with no password changed. | fixed |
| UNI-4216 | P2 | Names and messages made only of spaces were accepted, two bookings in the same instant shared a reference, and a New Zealand claim was given an Australian state's contacts. | fixed |

The last five rows came from an independent fault sweep of the finished branch: 8 serious points and 31 smaller ones. Two of
the 8 were in the tests: one that could not fail, and one that could have been pointed at a database on another machine. All 8
and 9 of the smaller ones are fixed, each with a test seen to fail first. Both auditors then walked every cell again.

Kind table (repeated-finding rule):

| Kind | Design change |
| --- | --- |
| Each form had its own idea of a valid phone number | One owner, `src/lib/validation/phone.ts`, used by every form and route here. |
| Refusals in server words | One owner, `src/lib/validation/please-check.ts`, turns a refusal into a sentence that names the box as the page does. |
| Success shown without proof | A form says "received" only when the server returned the id of the saved record. |
| A form sent twice | Each form holds a lock from the first press until the answer. |
| Phone styles that change the meaning of a layout class | The rule is gone, and `phone-layers.test.ts` refuses its return in any sheet every page loads. |
| Text no one can read | Pages in `app/` now get the styles they ask for (the settings did not scan that folder). No shared sheet may colour a box or a blurred panel: `readable-text.test.ts`. Every journey, and every word on ten pages, is also measured in the browser. |
| Progress shown before it happened | A step is shown only from the record of that step. A booking is always a request until someone accepts it. |

## Found and not fixed here

| Ticket | What it is |
| --- | --- |
| UNI-4218 | The contractor application stores blank answers for some questions. |
| UNI-4219 | Some screens call routes that do not exist. |
| UNI-4220 | When the reply to a saved form is lost, sending it again saves a second copy. |
| UNI-4221 | Response times and other statements with no evidence behind them, and photos that stay on the device. The claim page now says so about photos. |
| UNI-4227 | The search page lists made-up services, a made-up contractor, ratings and response times. |
| UNI-4226 | The booking form lets a person pick a past time before the server refuses it. The version of the wording agreed to on a claim is not stored. |
| UNI-4228 | The smaller points from the fault sweep, most of them already on main. |

## Limits of this run

- It covers six journeys on 11 pages. `INVENTORY.md` lists what was not walked.
- The outage is made by the database refusing the row, not by switching the database off.

## Blockers

1. **Production re-run** of every cell, after Phill merges and the deployment finishes. Real forms on the live site send real
   emails, so it also needs his GO on how they may be tested.
2. `CLAIM_NOTIFICATION_EMAIL` has to be set in Vercel, or no one is told of a new claim. The server logs an error while it is
   not set.
