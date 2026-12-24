# All 24 classes

Eight sessions of Biscuit's at once (2026-12-24). `remarks` has everything he said, a file for each session. `round-two` has the same for the eight he played later that day, after the first round's changes. `starts` has the saves they began from, which are handy for trying a class again:

| Save | What's in it |
|---|---|
| `all-90.json` | Every class at 87 with its quest ability, character level 91, Frostfang cleared, and the ladder down to 140 |
| `all-100.json` | Every class at 100, everything unlocked, and the ladder down to 180 |
| `early-50.json` | The first seven classes at 49, with Cinderdeep cleared |
| `nine-90.json`, `nine-100.json` | What the two sessions with the newest classes had, before the other saves were made |

To play one, from `tools/petgamer`:

```bash
./trial.sh laps playthroughs/all-24/starts/all-90.json 16 70 8231
```

The prompts are `prompts/by-kind.md` (six classes, the same two friends), `prompts/by-hand.md` (the Showground), `prompts/early-50.md`, and the two in `starts`.
