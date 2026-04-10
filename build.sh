#!/bin/bash
# build.sh — rebuilds SankeyChart.bicw from source
# Run from the repo root: bash build.sh

set -e

BUILD=build
DIST=dist

echo "Cleaning build directory..."
rm -rf "$BUILD"
mkdir -p "$BUILD/src" "$BUILD/style" "$BUILD/icon"

echo "Copying source files..."
cp src/widgetconfig.json  "$BUILD/"
cp src/sourcefile.js      "$BUILD/src/"
cp src/style/sankey.css   "$BUILD/style/"
cp src/icon/icon.png      "$BUILD/icon/"

# Dependencies — use local copies if present, otherwise download
if [ -f "src/d3.min.js" ]; then
  echo "Using bundled d3.min.js"
  cp src/d3.min.js         "$BUILD/src/"
else
  echo "Downloading d3 v5..."
  curl -sL "https://cdn.jsdelivr.net/npm/d3@5.16.0/dist/d3.min.js" -o "$BUILD/src/d3.min.js"
fi

if [ -f "src/d3-sankey.min.js" ]; then
  echo "Using bundled d3-sankey.min.js"
  cp src/d3-sankey.min.js  "$BUILD/src/"
else
  echo "Downloading d3-sankey v0.12.3..."
  curl -sL "https://cdn.jsdelivr.net/npm/d3-sankey@0.12.3/dist/d3-sankey.min.js" -o "$BUILD/src/d3-sankey.min.js"
fi

echo "Packing .bicw..."
mkdir -p "$DIST"
cd "$BUILD"
zip -r "../$DIST/SankeyChart.bicw" widgetconfig.json src/ style/ icon/
cd ..

echo ""
echo "Done → $DIST/SankeyChart.bicw ($(du -sh $DIST/SankeyChart.bicw | cut -f1))"
