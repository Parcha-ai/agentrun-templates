# Hero harness marks

The hero uses the existing Claude Code (`claude.svg`), OpenAI/Codex (`openai.svg`)
and Pi (`pi.svg`) assets. Its outlined dark discs keep the marks at their original aspect ratios.

Additional marks retrieved 2026-11-25:

- `goose.svg`: official [goose repository](https://github.com/aaif-goose/goose/blob/main/documentation/static/img/goose.svg), fetched from `https://raw.githubusercontent.com/aaif-goose/goose/main/documentation/static/img/goose.svg`.
  SHA-256: `27cb1fef4a85a1779394dbfd0c7d5285d8cb6b120b36446b1cdbd9aad798da0b`.
- `opencode.svg`: official dark-background mark from [OpenCode brand assets](https://opencode.ai/brand), `https://opencode.ai/brand/files/opencode-logo-dark.svg`.
  SHA-256: `c6e736136fe3c57f98ea73228907c6ac7cc1ced6216ddef1feb637d84737a2b5`.
- `cursor.svg`: exact copy of the website's existing `public/logos/agents/cursor.svg`.

SVG source bytes are unchanged. The static hero stack uses white outlines with the
page background as its fill. CSS renders the single-color Codex, Goose, Cursor and
Pi marks in white; Claude and OpenCode retain their supplied colors.
