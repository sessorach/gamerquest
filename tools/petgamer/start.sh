#!/bin/bash
# Start a session for our pet gamer. Usage: tools/petgamer/start.sh [runs=12] [calls=90] [port=8210]
# Leaves the game running in the background; `play` talks to it, stop.sh ends it.
cd "$(dirname "$0")"; mkdir -p logs; P=${3:-8210}; L=logs/$(date +%Y%m%d-%H%M%S).log
[ -f .pid ] && kill -0 "$(cat .pid)" 2>/dev/null && { echo "A session is already running (stop.sh ends it)."; exit 1; }
setsid nohup node harness.cjs serve $P ${1:-12} ${2:-90} "$PWD/biscuit.save.json" "$PWD/$L" > .out 2>&1 &
echo $! > .pid; echo $P > .port
for i in $(seq 40); do grep -q ready .out && { echo "ready, log: tools/petgamer/$L"; exit 0; }; sleep 0.25; done
echo "didn't start:"; cat .out; exit 1
