# Decisions
Approval: PROPOSED/APPROVED/REJECTED/SUPERSEDED. Implementation: NOT_STARTED/IN_PROGRESS/IMPLEMENTED/VERIFIED/FAILED/BLOCKED/NOT_APPLICABLE. Owner alone approves; AI records explicit evidence, never infers. VERIFIED requires test evidence.
|ID|Decision|Approval|Implementation|Evidence|
|---|---|---|---|---|
|D01|V0.0.1 docs only|APPROVED|IMPLEMENTED|Owner request|
|D02|VN own products, LLM discovery|APPROVED|NOT_APPLICABLE|Owner request|
|D03|Next/Medusa/Payload vs alternatives|PROPOSED|NOT_STARTED|PoC first|
|D04|Linh chi/quà/handmade MVP|PROPOSED|NOT_STARTED|SKU pending|
|D05|Reuse source, no multi-tenant|PROPOSED|NOT_STARTED| |
|D06|SEO/feed before protocols|PROPOSED|NOT_STARTED| |
|D07|COD first|PROPOSED|NOT_STARTED| |
|D08A|Private repo|PROPOSED|NOT_STARTED|Public observed, owner choice unknown|
|D08B|License|PROPOSED|NOT_STARTED| |
|D09|AI support/human review|PROPOSED|NOT_STARTED|Safety rules remain binding|
|D10|V0.0.2 marketing/tracking/prompts|APPROVED|IMPLEMENTED|Owner request, d65429b|
|D11|Adapters/consent|PROPOSED|NOT_STARTED| |
|D12|Short branches/PR|PROPOSED|NOT_STARTED| |
|D13|Git source of state/handoff|APPROVED|IMPLEMENTED|Owner request|
|D14|V0.0.3 governance docs only|APPROVED|IMPLEMENTED|Owner explicitly agreed 12/12/2026|
|D15|Concise execution, token efficiency and advisory model routing|APPROVED|IMPLEMENTED|Owner explicitly agreed 12/12/2026; docs only, effectiveness unverified|
|D16|Local T002 PoC: Next.js + Medusa + PostgreSQL, three sample SKUs, zero spend, defer Payload|APPROVED|VERIFIED|Owner confirmed scope 12/12/2026. Windows native and [Linux Compose CI](https://github.com/phuongndfree/AI-Ready-Commerce-Platform/actions/runs/48996939348) passed. Production stack approval belongs to T005.|
|D17|T003 thử một luồng SKU, giá/tồn, giỏ và COD bằng dữ liệu giả|APPROVED|VERIFIED|Owner đã duyệt phạm vi. Windows native và [Linux Compose CI](https://github.com/phuongndfree/AI-Ready-Commerce-Platform/actions/runs/49001248704) PASS.|
ADR: context, alternatives, owner evidence/date, consequences, rollback. D14 does not approve MVP/stack/budget.
