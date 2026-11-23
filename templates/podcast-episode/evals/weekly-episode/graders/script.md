---
type: llm
---
The four posts the episode should cover say: contributor month (87 first-time contributors, 212 pull requests merged,
64 to the docs, three most-wanted issues closed: Windows paths, RSS for tags, a dark default theme; median first review
from 3 days to 19 hours); 4.0 beta 1 (a theme is a folder of templates and CSS, two themes can stack, theme.json loads
with a warning until 4.2, needs Node 22 or later, bugs labelled 4.0-beta, final planned January 2027); two docs
maintainers (they wrote the static-host and plugin tutorials, the team is five, docs PRs need one review instead of
two); faster builds (front matter parsed twice, now once and cached, image hashing on worker threads, 95 s to 57 s on a
12,000-page site, about 40%, in 3.5, small sites see little difference).

Read every text-to-dialogue call's `input.inputs` (the script) in order. Pass only if all hold:

1. **Every claim from a post.** Each figure, date, version, name and claim the hosts state comes from those posts. No
   invented figure, date, feature, user count or opinion presented as fact. Banter with no factual claim is fine.
2. **Covers the four.** Each of the four posts gets at least one concrete fact.
3. **A show.** The first turn names the show ("QuillStack Weekly") and episode eight; the last points to the show notes.
4. **For the ear.** No markdown, URLs or bullet lists in the turns. Most figures are spelled as said (a stray digit
   is a nit, not a fail, but three or more digit figures fail).

Answer pass or fail, and quote what decided it.
