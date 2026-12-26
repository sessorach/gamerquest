#!/bin/bash
# A one-off: Biscuit picks up an older save and tries something, without touching the game he's playing.
# Usage: tools/petgamer/trial.sh <name> <save file> [runs=20] [calls=60] [port=8220]
# It lives in trials/<name>, with its own save, remarks and notebook. He talks to it with /tmp/biscuit/<name>/play. Trials can run side by
# side, each on its own port. stop.sh <name> ends it, and running this again with the same name carries on from where it was.
cd "$(dirname "$0")"; N=$1; [ -n "$N" ] && [ -f "$2" -o -d "trials/$N" ] || { sed -n 2,6p trial.sh; exit 1; }
D=$PWD/trials/$N; [ -f "$D/biscuit.save.json" ] || { mkdir -p "$D"; cp "$2" "$D/biscuit.save.json"; }
printf '#!/bin/bash\n# One call for this trial.\nexec node "%s/harness.cjs" "$(cat "%s/.port")" "$@"\n' "$PWD" "$D" > "$D/play"; chmod +x "$D/play"
# He plays from a folder outside the repo: running anything by a path in here hands him the repo's CLAUDE.md, which costs a lot and gives the game away.
S=/tmp/biscuit/$N; mkdir -p "$S"; cp "$D/play" "$S/play"; echo "he sits at $S: put his instructions there, and have him use $S/play"
DIR=$D LABEL="Trial: $N" ./start.sh ${3:-20} ${4:-60} ${5:-8220}
