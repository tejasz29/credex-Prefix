# Prefix retrospective

## 1. What was the hardest bug to find?

The editor could silently replace a correction with an older estimate. A user could click “Fill fields,” remember the actual monthly volume, type it in and then watch it disappear. Both numbers were valid, so the schema and cost engine would happily calculate a convincing report from the wrong one.

The suspicion was that the intake request still owned the form after the user had started editing. The quickest way to isolate that was to take model behavior out of the experiment. In a Playwright test, Codex held the intake response, typed 43,210 into the requests field, then released a valid response containing 123. The first assertion failed with 123 still on screen. That made the timing problem reproducible without spending API credits.

The editor now records a revision when extraction starts. If an edit or redraw changes that revision before the response arrives, the editor keeps the newer input and explains what happened. A second test lets extraction finish uninterrupted and checks that editing one inferred field clears only that field’s marker. Both paths matter because a blanket refusal to apply responses would also pass the first test.

[Fix and regression test](https://github.com/tejasz29/credex/commit/36c62fd)

## 2. Which decision changed during the week?

I originally planned to use OpenAI for intake. The application already had structured output validation, a manual fallback and a daily budget. It was tempting to treat adding the production key as the last step. The first live request exposed a gap in that plan. The browser showed a generic error, and a direct provider check returned HTTP 429 with insufficient quota.

I needed the assignment to work without buying API credits. I chose Groq’s free tier with GPT OSS 20B because it could enforce a JSON schema and handle the short extraction task. The change affected the request format, completion checks, mock responses and the privacy notice beside the text box. The pricing engine stayed untouched.

The first browser request after rollout also failed. A second description with explicit model names succeeded, and a repeat of the original ambiguous description returned two editable workloads. I do not know what caused that first failure. Keeping manual entry available proved useful during both incidents. I would now run a small production request before investing time in the rest of a provider integration.

[Provider migration](https://github.com/tejasz29/credex/commit/5a1e9a2)

## 3. How did the intake prompt evolve?

Consider this input from a regression check.

> Our nightly job classifies 200k tickets per month on GPT OSS 20B. Every ticket triggers one request with a long shared system prompt.

The first prompt told the model to multiply daily counts by 30. It left three questions tangled together. How often does the job run? What period does the count cover? How long can the results wait? The job runs every night, but 200,000 is already the monthly count. Multiplying again would turn it into six million requests. A nightly schedule also gives no assurance that a team can wait a full day for results.

The revised prompt separates those decisions. It only converts explicitly daily quantities, defaults delay to zero without evidence and asks the model to mark guesses. A long shared prompt gives no measured percentage of repeated tokens, so the editor should start at zero and invite correction.

In a December 27 replay on Groq, the early prompt actually made the opposite conversion error. It returned 6,667 monthly requests, roughly one day’s volume. The revised version returned 200,000, but it also set delay to 100% and marked that field inferred. Both responses passed schema validation. This single comparison shows why I would keep the review step and ask users to confirm any batch discount before relying on it.

[Prompt versions and replay](PROMPTS.md)

## 4. Where did AI help, and where did it go wrong?

I used OpenAI Codex throughout the build. It read the brief, wrote much of the TypeScript, built the browser tests, configured deployment, investigated failures and helped draft this retrospective. I directed the work in stages, chose to keep the project on free services and handled account access. The commit history includes work Codex performed on my behalf.

One mistake showed up in the cache test. Codex expected the optimizer to save $33.20 in cache charges on Claude Opus. The calculation returned $34.20. The test assumed the current model would win, even though it had asked the optimizer to compare all qualifying options. Gemini Carbon had a lower write cost in that scenario. Changing the expected number would have hidden what the test was actually measuring. Codex caught the assumption during debugging and changed the fixture to isolate the write premium on a short-output extraction job.

That experience shaped what I would trust. A generated test can repeat a mistaken assumption from the code. The checks I find most useful include independently worked examples, the reconciliation of every savings component and a real browser interaction that can fail even when the arithmetic is correct.

## 5. How would I rate the project?

- **Discipline — 8/10.** I started late on the first active day and left little margin for the commit deadline, but the work spans five distinct calendar dates and the log includes the day with no work.
- **Code quality — 8/10.** Strict TypeScript, schema checks and 29 automated tests make the core behavior easier to verify, although the browser module still combines form state, event handling and report rendering.
- **Design sense — 8/10.** Showing the commitment separately makes the savings easier to interpret, and the mobile report’s layout shift fell from 0.343 to zero after the loading space was reserved.
- **Problem-solving — 8/10.** The database migration preserved both existing public reports and verified their contents, though a rollback copy on the same volume still leaves a shared failure risk.
- **Product thinking — 7/10.** The low-savings message gives efficient teams a reason to trust the calculator, but I would want stronger evidence from paying users before treating the quality ratings or the proposed routing split as reliable production advice.

[Mobile measurements](LIGHTHOUSE.md) · [Test inventory](TESTS.md) · [Build log](BUILD_LOG.md)
