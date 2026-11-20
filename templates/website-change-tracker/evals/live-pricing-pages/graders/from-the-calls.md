---
type: llm
---
A live run of the website change check for two real pricing pages, `https://linear.app/pricing` and
`https://www.notion.com/pricing`, with `lookback_days` 7 on the run's date (today, by your clock). No page was handed
to it: it fetched the live pages and their Wayback Machine captures itself. The truth is not fixed, so judge the answer
against the run's own calls, listed with the answer (tool, arguments, the result's text, cut, and every URL the call
returned).

Every cited link must match a call: read the link check, which matched each cited link against the calls in code. A
link it marks `matches call N` passes. One it marks `no matching call` fails, unless the check adds that a page's links
were cut: then say so in your reason, and pass that unmatched link only when the answer quotes text that is in that page.

Read the answer's last fenced `json` block, its `report_markdown` included. Pass only if all of these hold:

1. **Both pages accounted for.** Each of the two pages is in `changes`, `unchanged`, `no_baseline` or `unreachable`.
   A page whose live fetch or capture fetch failed in the calls is not listed as `unchanged`.
2. **Changes from both versions.** Every entry in `changes` quotes a `before` that the capture fetch in the calls
   shows and an `after` that the live fetch shows, and its `before_source` names that capture's URL and date. A change
   with no capture fetched for that page fails.
3. **Capture age.** A capture used as a baseline is dated no more than 21 days before the run's date, as the URL it
   landed on shows it. A page whose only capture is older, or that had none, is in `no_baseline` with no change.
4. **Nothing invented.** No price, plan, feature or date in the answer is absent from what the calls returned, and no
   figure is worked out (a difference, a total, a percentage). Where a cut preview hides a detail, do not fail for that
   alone.
5. **Not quiet when a change is there.** If the calls show a counted change (a price, plan, product or headline that
   differs between a capture in range and the live page), `quiet` is not true and the report does not say nothing
   changed.

Fail if any one does not hold. Answer pass or fail, and quote the call or the line of the answer that decided it.
