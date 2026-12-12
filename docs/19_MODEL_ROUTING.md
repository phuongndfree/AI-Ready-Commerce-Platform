# Model routing — D15
Goal: minimize cost per verified successful task, subject to correctness, security, scope and acceptance. Owner approved policy 2026-12-12; no benchmark yet.
| Task risk | Suggested configuration |
|---|---|
| Low: docs, handover, small CSS | Luna Medium if available |
| Normal: CRUD, UI, API, tests | GPT-6.2 Sol Medium default |
| Complex: integration, debugging, schema | Sol High |
| High risk: auth, payment, destructive migration, architecture review | strongest available suitable model, High (e.g. Astra if available) |
Names are user-facing examples, not guaranteed availability or current pricing. GPT-6.3 unassessed. No automatic model switch or paid usage without owner authorization. If model unavailable, report and use approved alternative. High effort does not guarantee correctness.
Escalate after two unsuccessful fixes or earlier on uncertainty/security risk; stop speculative retries, preserve evidence and checkpoint. Independent review for high-risk changes. Never lower required tests.
Benchmark on isolated same-base tasks with fixed acceptance and comparable tools; record model/effort, tokens if exposed, elapsed time, retries, first-pass success, regressions, unauthorized changes, actual cost/quota if available. Cost per success = total cost including failures / verified successes; undefined if zero successes. Distinguish API price from Codex quota. Missing usage = NA. Suggested pilot 10–20 tasks, not statistically conclusive; no fixed routing percentages until evidence. Owner approves material policy changes.
