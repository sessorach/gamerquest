# Working on GamerQuest

My own working notes: file locations, habits, workflow. Read this at the
start of a session. For what the game is and every design decision, see
`design/DESIGNER_NOTES.md`, the one designer document. Keep that a clean
decision record; my habits go here.

## Where things are

- `design/DESIGNER_NOTES.md`: every decision, most important first, dated.
- `design/todo/OPEN_QUESTIONS.md`: what's still undecided.
- `design/todo/IDEAS_BACKLOG.md`: loose ideas, plus "Reviewed and
  declined" for things we turned down.
- No code yet (2026-12-06): we're settling the design first.

## Standing habits

- **Save decisions as they're made.** The container is temporary and my
  context gets compacted. After each decision, update DESIGNER_NOTES and
  OPEN_QUESTIONS and commit. Before a long stretch of work or whenever
  the conversation is getting long, make sure everything important from
  the chat is in these notes; the chat itself won't survive.
- **One question at a time** when working out design. Give a
  recommendation and why; don't hand over a table of options to answer
  at once.
- **Check numbers before stating them.** Anything with odds, damage
  curves or drop rates gets computed or simulated, not eyeballed. Say
  which side and sign an adjustment goes on.
- **Data over prose.** Classes, abilities, talents, monsters, items live
  in data files the code reads. Never derive a game fact by scraping text.
- **Keep code as simple as it can be.** Shortest clear version. Comments
  explain why, not what.
- **Look before committing UI.** Serve it locally, drive it with
  Playwright, screenshot desktop and phone sizes, and look at the
  screenshots.
- **Draft in chat, then commit.** Commit messages say why.
- **Voice:** plain, short, a little dry. Skip "genuinely", "real" as an
  intensifier, "notably", and stacked "X, not Y" clauses.
- **Time estimates are guesses;** give rough scope, not a confident
  number.
