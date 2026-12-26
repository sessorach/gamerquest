#!/bin/bash
# File a finished playthrough and leave a fresh save. Usage: tools/petgamer/archive.sh [no-memories]
# Its save, notebook, prompts, remarks and milestones move to playthroughs/N. BISCUIT.md, DIARY.md, FEEDBACK.md and scrapbook/ stay
# where they are: they cover every game. In the next one he starts from notebook/ and can look things up in BISCUIT.md, unless you say no-memories.
cd "$(dirname "$0")"; ./stop.sh >/dev/null
[ -f biscuit.save.json ] || { echo "There's no save to file."; exit 1; }
n=1; while [ -e "playthroughs/$n" ]; do n=$((n + 1)); done; d=playthroughs/$n; mkdir -p "$d"
cp ../../.claude/agents/pet-gamer.md "$d/persona.md"
for f in biscuit.save.json NOTEBOOK.md FRESH milestones.json playtime.json remarks saves; do [ -e "$f" ] && mv "$f" "$d/"; done
mkdir -p remarks prompts "$d/prompts"; mv prompts/[0-9]*.md "$d/prompts/" 2>/dev/null # the templates (arena, whatif) stay
[ "$1" = no-memories ] && echo "This game was started with no memories of the others, so he isn't shown his notebook or BISCUIT.md." > FRESH
echo "Filed as tools/petgamer/$d. Add a heading for game $((n + 1)) to DIARY.md and FEEDBACK.md, and a column to BISCUIT.md."
echo "The next session starts a new game, $([ -f FRESH ] && echo 'with no memories' || echo 'with his usual notebook')."
