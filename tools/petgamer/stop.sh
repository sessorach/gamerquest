#!/bin/bash
# End the session. The save was written after the last call.
cd "$(dirname "$0")"; [ -f .pid ] && kill "$(cat .pid)" 2>/dev/null; rm -f .pid .port .out; echo stopped
