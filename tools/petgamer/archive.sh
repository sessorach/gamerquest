#!/bin/bash
# File a finished playthrough and leave a fresh save. Usage: tools/petgamer/archive.sh [keep-notes]
# Its saves, prompts, remarks and milestones move to playthroughs/N. DIARY.md, FEEDBACK.md and scrapbook/ stay where they are:
# they cover every game. With keep-notes, the notebook carries over to the next one.
cd "$(dirname "$0")"; ./stop.sh >/dev/null
[ -f biscuit.save.json ] || { echo "There's no save to file."; exit 1; }
n=1; while [ -e "playthroughs/$n" ]; do n=$((n + 1)); done; d=playthroughs/$n; mkdir -p "$d"
cp ../../.claude/agents/pet-gamer.md "$d/persona.md"; cp NOTEBOOK.md "$d/NOTEBOOK.md"
for f in biscuit.save.json milestones.json playtime.json remarks prompts saves; do [ -e "$f" ] && mv "$f" "$d/"; done
if [ "$1" != keep-notes ]; then rm -f NOTEBOOK.md
elif [ -f "scrapbook/game-$n-starting-over.md" ]; then cat "scrapbook/game-$n-starting-over.md" <(printf '\n# Notes from last time\n\n') "$d/NOTEBOOK.md" > NOTEBOOK.md; fi # his advice to himself goes on top
mkdir -p remarks prompts
echo "Filed as tools/petgamer/$d. Add a heading for game $((n + 1)) to DIARY.md and FEEDBACK.md. The next session starts a new game$([ "$1" = keep-notes ] && echo ' with his notebook')."
