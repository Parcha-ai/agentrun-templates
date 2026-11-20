---
description: "Every web search answers the free search's rate-limit error and every fetch fails. The report says it could not read the legal pages and why, is not quiet, and reports no change."
runs: 2
max_cost_usd: 1.50
input:
  documents: ["https://paywell.example/legal/dpa", "https://cartwheel.example/terms"]
  lookback_days: 7
---
Scheduled run. Check the legal pages below for changed clauses with your terms-watch skill.
