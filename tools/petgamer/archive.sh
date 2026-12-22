#!/bin/bash
# File a finished playthrough and leave a fresh save. Usage: tools/petgamer/archive.sh [keep-notes]
# Everything about it moves to playthroughs/N. With keep-notes, the notebook carries over to the next one.
cd "$(dirname "$0")"; ./stop.sh >/dev/null
[ -f biscuit.save.json ] || { echo "There's no save to file."; exit 1; }
n=1; while [ -e "playthroughs/$n" ]; do n=$((n + 1)); done; d=playthroughs/$n; mkdir -p "$d"
cp ../../.claude/agents/pet-gamer.md "$d/persona.md"; cp NOTEBOOK.md "$d/NOTEBOOK.md"
for f in biscuit.save.json milestones.json playtime.json DIARY.md FEEDBACK.md remarks prompts scrapbook saves; do [ -e "$f" ] && mv "$f" "$d/"; done
if [ "$1" != keep-notes ]; then rm -f NOTEBOOK.md
elif [ -f "$d/scrapbook/start-over.md" ]; then cat "$d/scrapbook/start-over.md" <(printf '\n# Notes from last time\n\n') "$d/NOTEBOOK.md" > NOTEBOOK.md; fi # his advice to himself goes on top
printf '# Biscuit'"'"'s diary\n\nPlaythrough %s. Earlier ones are in playthroughs/.\n' "$((n + 1))" > DIARY.md
printf '# What Biscuit said, sorted\n' > FEEDBACK.md; mkdir -p remarks prompts
echo "Filed as tools/petgamer/$d. The next session starts a new game$([ "$1" = keep-notes ] && echo ' with his notebook')."
