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
the application code of
`4b0a3fa7`, just before it was committed; after that only test files changed. The two auditors disagreed along the way (30 cells in the first two rounds, 6 in the fourth), and Codex
was right each time (`disagreements.md`).

Other checks on 9c6a69ee (the same application code, three more tests): type-check and lint clean, unit tests 1,335 passed and 2 skipped, and 120 browser checks passed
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
| UNI-4225 | P1 | A claim saved on the device to send later was not checked first. If the server then refused it, the draft was already gone. | fixed |
| UNI-4226 | P1 | A booking at Broken Hill, Lord Howe Island, Norfolk Island, Eucla, the Chatham Islands, Christmas Island or the Cocos Islands was stored at the wrong time. | fixed |

Kind table (repeated-finding rule):

| Kind | Design change |
| --- | --- |
| Each form had its own idea of a valid phone number | One owner, `src/lib/validation/phone.ts`, used by every form and route here. |
| Refusals in server words | One owner, `src/lib/validation/please-check.ts`, turns a refusal into a sentence that names the box as the page does. |
| Success shown without proof | One rule, `src/lib/validation/receipt.ts`: the server said it was saved and gave the id of the record. The claim, booking and contact forms and the queue all use it. The same file says what proves a form was NOT saved; any other reply is called unconfirmed, and the page asks the person to call before sending again. |
| A form sent twice, or changed while it is being sent | Each form holds a lock from the first press until the answer, and nothing on it can be changed in that time. |
| Phone styles that change the meaning of a layout class | The rule is gone, and `phone-layers.test.ts` refuses its return in any sheet every page loads. |
| Text no one can read | Pages in `app/` now get the styles they ask for (the settings did not scan that folder). No shared sheet may colour a box or a blurred panel: `readable-text.test.ts`. Every journey, and every word on ten pages, is also measured in the browser. |
| An answer accepted on the page that the server will refuse | One version of a claim is checked with the server's own schema before it is sent, saved or cleared. Box lengths come from the same schema. |
| One claim living in two places | A claim the server refused stays in the queue, and only there, until the person removes it. The page shows why it was refused and the answers, to give again in a new claim. Opening it in the form was tried first and taken out: the two copies could disagree. |
| The page says more than it knows about a saved claim | The waiting screen reads the queue itself each time. Only a claim number from the server shows "submitted", and a claim that has left with no answer heard is only called "no longer waiting on this device". Each attempt is recorded before it is sent, so a claim that was tried is never called unsent. The queue also counts the sends that got a definite no: a claim refused after a lost reply is not called refused for good, and the page asks the person to call before making another. |
| Two tabs changing the same saved claim | A browser that cannot keep two tabs in order does not save claims to send later. It keeps the answers on the page, says the claim was not sent and gives the phone number. |
| A clock guessed from the state alone | One function gives the clock from state and postcode, and a test holds it to every zone the IANA database lists for Australia, its territories and New Zealand. Where a postcode has more than one, the page asks. |
| One person's claim shown to the next person on the same device | A refused claim shows no details until the email address on it is given. A phone number is not enough: an Australian and a New Zealand number can have the same digits. |
| Progress shown before it happened | A step is shown only from the record of that step. A booking is always a request until someone accepts it. |

## Found and not fixed here

| Ticket | What it is |
| --- | --- |
| UNI-4218 | The contractor application stores blank answers for some questions. |
| UNI-4219 | Some screens call routes that do not exist. |
| UNI-4220 | When the reply to a saved form is lost, sending it again saves a second copy. |
| UNI-4221 | Response times and other statements with no evidence behind them, and photos that stay on the device. The claim page now says so about photos. |
| UNI-4235 | Smaller points from the second sweep: checks on blank answers, wording after a failed email, phone numbers written as +61 1300, and others. |
| UNI-4226 | The booking form lets a person pick a past time before the server refuses it. The version of the wording agreed to on a claim is not stored. |

## Limits of this run

- Two of the three Chatham Islands postcodes (8016 and 8944) come from unofficial lists, not NZ Post.
- Saving a claim to send later is behind a setting that is off by default. It is covered by unit tests, not by the browser journeys.
- It covers six journeys on 11 pages. `INVENTORY.md` lists what was not walked.
- The outage is made by the database refusing the row, not by switching the database off.
- The check that refuses a database holding someone's tables is proven by unit tests only. It was not tried on a real one.

## Blockers

1. **Production re-run** of every cell, after Phill merges and the deployment finishes. Real forms on the live site send real
   emails, so it also needs his GO on how they may be tested.
2. `CLAIM_NOTIFICATION_EMAIL` has to be set in Vercel, or no one is told of a new claim. The server logs an error while it is
   not set.
