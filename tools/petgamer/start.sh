#!/bin/bash
# Start a session for our pet gamer. Usage: tools/petgamer/start.sh [runs=12] [calls=90] [port=8210]
# Leaves the game running in the background; `play` talks to it, stop.sh ends it. trial.sh uses this too, with DIR set to its own folder.
cd "$(dirname "$0")"; D=${DIR:-$PWD}; mkdir -p "$D/logs"; P=${3:-8210}; L=$D/logs/$(date +%Y%m%d-%H%M%S).log
[ -f "$D/.pid" ] && kill -0 "$(cat "$D/.pid")" 2>/dev/null && { echo "A session is already running (stop.sh ends it)."; exit 1; }
setsid nohup node harness.cjs serve $P ${1:-12} ${2:-90} "$D/biscuit.save.json" "$L" > "$D/.out" 2>&1 &
echo $! > "$D/.pid"; echo $P > "$D/.port"
for i in $(seq 60); do grep -q ready "$D/.out" && { echo "ready, log: ${L#$PWD/}"; exit 0; }; sleep 0.25; done
echo "didn't start:"; cat "$D/.out"; exit 1
