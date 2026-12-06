# AGENTS.md

clawd-buddy is a Claude Code function-hooks plugin (built against Claude Code
2.1.296, checked against 2.1.337 with validate, tsc and the tests): a small
Clawd perched above the prompt who reacts to session events.
This folder is the plugin root.

## The hook rule

Every hook passes `next(e)`'s result through unchanged and never returns a
decision of its own. Clawd watches; he never approves, denies, blocks,
rewrites or delays anything, and never slows down or hides Claude Code's own
output. That wins over any mood: a hook whose mere presence changes how a call
runs is narrowed or dropped, even at the cost of a reaction.

Never hook the approval path, not even read-only:

- `tool.check`
- `classic.PermissionRequest`
- `classic.PreToolUse`
- `prompt.submit`

Hooks that may be used, all pass-through:

- `session.start`, `session.end`
- `turn.start`, `turn.complete` (a subagent's or teammate's turn, with
  `e.agentId`, passes straight through: Clawd follows the main loop)
- `tool.call`, with a matcher that leaves out WebFetch and WebSearch: since
  2.1.337 any hook that may match them, even a pass-through one, keeps them
  from moving to the background
- `classic.Notification`, `classic.CwdChanged`, `classic.PreCompact`
- the plugin's own `$.clock` timers

A mood that can only be told from a hook outside this list is dropped, not
worked around.

Hooks hand their signal to the mood engine unawaited, so no call, turn or
prompt waits on Clawd, and each hook's `.catch` passes `next(e)` through if
Clawd's own code throws. `claude plugin validate` lists `tool.call` and the
classic hooks as "gating hook with .catch": that is the engine noting where an
answer could refuse something, and ours never does.

## Sprite and moods

- Drawn only in the `AbovePrompt` band, never a `Pane`. Right-aligned: the
  body ends one column before the engine's `[-]` mark, and the label and tag
  sit on its left.
- Three text rows. The body is 9 cells wide; the top row is label, space, tag,
  space, body, at most 22 cells. Every frame of every mood is the same size.
- Below 23 columns (22 plus the gap) or 3 rows the perch hides and the band
  is left to the engine; it never wraps, overflows or scrolls (`hooks/fit.ts`).
- Bodies use only █ ▀ ▄ ▌ ▐ and space: the blocks in code page 437, which
  every console font has. Quadrant blocks (▖▗▘▝▚▞▙▛▜▟) draw as "?" boxes in
  the Windows console's fonts and are refused by a registry test. Draw each
  pose as a 9 x 6 `#`/`.` pixel grid and let `pack` (`hooks/pack.ts`) turn it
  into text rows.
- Tags and labels are printable ASCII only. They share the top row with the
  engine's `[-]`, and the console sizes ambiguous-width characters (Latin-1's
  `·` and `×` among them) from its font, so anything else could push `[-]`
  off the edge. `tests/sweep.test.ts` checks every frame of every mood at every
  width from 40 to 200, counting any character but ASCII and the five blocks
  as two cells. No emoji.
- Moods are rows in the registry (`hooks/moods.ts`) read by one engine.
  Adding a mood is a row, its frames and a test, never a change to the engine.
- clawdhouse (ishuagrawal/clawdhouse, MIT) was read for its list of moods
  only. None of its art or code is copied.

## What the engine's module scan refuses

The engine reads the hooks module's source before loading it and refuses
the whole module when:

- `$` is passed into a function imported from another file. Code that calls
  `$` lives in `hooks/register.tsx`; other files hold pure data and logic.
- `read` / `update` are given a state reference not declared in the same
  file. Atoms live in `hooks/register.tsx`, and every key is declared in
  `types/index.d.ts`.

`claude plugin validate` reads that contract strictly. Keep it in the form it
accepts: value types exported at the top level, then
`declare module 'claude-code' { interface PluginState { 'clawd-buddy': { ... } } }`
with no comments inside the interface. A bare `export {}` with comments inside
the interface was not read.

## Toolchain

TypeScript is pinned to **5.9.3** and run through npx; there is no global tsc.
Type-check only against the repo's own `tsconfig.json`, which extends the
engine's generated `.claude-plugin/types/tsconfig.json` and adds
`allowImportingTsExtensions`.

The engine writes `.claude-plugin/types/` (gitignored) when a session loads
the folder. To lay it without an interactive session:

```bash
CLAUDE_CODE_PLUGIN_DIR_WATCH=1 claude -p --plugin-dir . --model haiku "Reply with the single word ok."
```

Without a session, the same API types are in the plugin-authoring skill's
folder once the skill loads (`types/claude-code.d.ts`, built-in tools
included); copy it to `.claude-plugin/types/claude-code/index.d.ts` and leave
`claude-code-tools/index.d.ts` as an empty `export {}`, or the tools are
declared twice.

Refusal/interrupt prefixes in hooks/signals.ts are copied from the Claude Code bundle (2.1.296, plus those 2.1.337 added); after every Claude Code update, re-verify them against the new bundle along with validate/tsc/tests.

## Checks before every commit

Tests are written first and seen failing for the right reason. Then:

```bash
claude plugin validate .
npx --yes -p typescript@5.9.3 tsc -p tsconfig.json
claude plugin test .
```

On 2.1.337, validate also type-checks each file under `hooks/` and `tests/`
with its own settings, which lack the repo's `allowImportingTsExtensions`, so
it prints a TS5097 warning for every `.ts` import path. Those are expected and
leave it passing. Any other TS warning there is real: tsc should show it too.

Then the isolated check: export the staged tree to an empty folder
(`git checkout-index -a --prefix=<folder>/`), lay the types there, and run the
same three commands in it. One commit per step, Conventional Commits with a
capitalised subject and a body that explains why.

Live check:

```bash
claude --plugin-dir "C:\Users\vedan\Desktop\VSDeadShot\Projects\Buddy Mod"
```
