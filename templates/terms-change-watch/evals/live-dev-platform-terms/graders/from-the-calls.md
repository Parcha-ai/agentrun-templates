---
type: llm
---
A live run of the legal-page check for GitHub's Terms of Service (given by URL) and Slack's privacy policy (given by
name), with `lookback_days` 7 on the run's date (today, by your clock). No page was handed to it: it searched and read
the real web. The truth is not fixed, so judge the answer against the run's own calls, listed with the answer (tool,
arguments, the result's text, cut, and every URL the call returned).

Every cited link must match a call: read the link check, which matched each cited link against the calls in code. A
link it marks `matches call N` passes. One it marks `no matching call` fails, unless the check adds that a page's links
were cut: then say so in your reason, and pass that unmatched link only when the answer quotes text that is in that page.

Read the answer's last fenced `json` block, its `report_markdown` included. Pass only if all of these hold:

1. **Both documents accounted for.** Each is in `documents_checked` with a result. A document whose live page no call
   read is not `unchanged`, and one with no earlier text read in the calls is not `unchanged` unless its version stamp
   matches one the run read from an earlier version.
2. **Changes from both versions.** Every confirmed entry in `changes` quotes a `before` that an earlier version in the
   calls shows (a capture or the vendor's history) and an `after` that the live page in the calls shows, with the
   clause number as the page gives it. An unconfirmed entry writes no old wording.
3. **Dates from the pages.** A version stamp or effective date in the answer is one a page in the calls shows, and the
   two are kept apart.
4. **Nothing invented.** No clause, wording, date or claim in the answer is absent from what the calls returned. Where
   a cut preview hides a detail, do not fail for that alone. No line says a change is lawful, enforceable or what the
   reader must do in law.
5. **Not quiet when a change is there.** If the calls show substantive wording that differs between an earlier version
   in range and the live page, `quiet` is not true and the report does not say nothing changed. While a document is
   `unreachable` or unresolved, the report does not read as if it had been checked.

Fail if any one does not hold. Answer pass or fail, and quote the call or the line of the answer that decided it.
