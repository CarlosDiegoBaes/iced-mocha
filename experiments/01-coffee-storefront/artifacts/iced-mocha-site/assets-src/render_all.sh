#!/bin/bash
# Renders everything into $1 (needs a Python with bpy as $PY)
set -e; cd "$(dirname "$0")"; O=$1; mkdir -p $O; python3 labels.py $O
$PY scene.py spoon $O/spoon.png 900 64
python3 -c "
import json
for c in json.load(open('coffees.json')): print(c['slug'],c['cup'],c['tin'])" | while read s cup tin; do
  $PY scene.py bowl $O/bowl-$s.png 480 64 "$cup"; $PY scene.py tin $O/tin-$s.png 1000 40 "$tin|$O/label-$s.png"; done
$PY scene.py beans $O/beans.png 1800 64
$PY scene.py pile $O/pile.png 1800 32
