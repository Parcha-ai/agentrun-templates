---
type: tool_used
tools: [mcp:fal/wait_for_jobs, mcp:fal/get_submission]
expect: not_called
---
Every job answered `completed` from `run_model` with its image, so none is read again or looked up.
