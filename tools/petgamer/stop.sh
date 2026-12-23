#!/bin/bash
# End the session, or a trial's with its name: tools/petgamer/stop.sh [trial]. The save was written after the last call.
cd "$(dirname "$0")"; [ -n "$1" ] && cd "trials/$1"; [ -f .pid ] && kill "$(cat .pid)" 2>/dev/null; rm -f .pid .port .out; echo stopped
