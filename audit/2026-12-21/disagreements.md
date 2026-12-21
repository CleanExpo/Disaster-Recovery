# Disagreements between the two auditors

Claude built the fixes and ran one set of tests. The second auditor is Codex. It wrote its own 60 tests from `BRIEF.md` (the
promises, not the code) in its own folder, without sight of Claude's tests, results or pictures. Codex cannot start a browser in
its sandbox, so Claude ran its tests and Codex judged the logs and the pictures.

| Round | Cells | Claude | Codex | Who was right, and what was done |
| --- | --- | --- | --- | --- |
| 1 | J1 happy and unexpected, 3 screens each | PASS | FAIL: the four agreements a claim asks for were not stored | Codex. Fixed. |
| 1 | J4 happy, 3 screens | PASS | FAIL: a booking was shown as confirmed before anyone had accepted it | Codex. It is now called a request. |
| 1 | J4 unexpected, 3 screens | PASS | FAIL: the damage range was dropped | Codex. Fixed. |
| 1 | J6 happy and invalid, 3 screens each | PASS | FAIL: the messages did not say what to do next | Codex. Reworded. |
| 2 | J3 happy, invalid and unexpected on a computer | PASS | FAIL: text on the page could not be read | Codex. The page's styles were never built. Fixed at the cause. |
| 2 | J4 invalid, 3 screens | PASS | FAIL: the Insurance Provider box looked blank | Codex. Fixed. |
| 2 | J5 happy and persistence, 3 screens each | PASS | FAIL: the filter or the account menu could not be read | Codex. Fixed. |

All of it is in UNI-4226. After round 2 Claude's own journeys got a check that measures whether each word on the last screen can
be read. It failed on the old version.

Three small changes were made to Codex's tests after it wrote them: one import path, and the new names of two buttons that Codex
itself had asked to rename. Codex ruled all three fair.

Round 3 ran the same 60 tests on the fixed version. All passed, and Codex, looking at all 60 pictures, passed all 60. Its first
answer in that round was 60 FAIL for one reason: Claude's script had moved the pictures out of the folder, so there was nothing to
look at. The same pictures were put back (their times match the run) and Codex judged again.

After a fault sweep the code changed again, so round 4 ran the same 60 tests on `7267e128`. All 60 tests passed, but Codex,
looking at the pictures, failed 6 cells: J3 happy and unexpected at all three sizes. The "Submit Another Request" button was green
on near-black. Claude had seen the same button earlier, taken it for a button still fading in, and was wrong: the colour was
settled, inherited from a shared style, and measured about 4.5 to 1, the lowest contrast allowed for small text. Claude's check had
let it through because it only fails under 3 to 1. The button is white now, and Claude's J3 journey measures its words. That check
failed on the old button at all three sizes.

Round 5 ran the same 60 tests on `1eb409ab`, with a new build. Codex passed all 60.

What Codex still doubts, and does not fail: a second navigation bar takes up room on phones. It is in UNI-4226.
