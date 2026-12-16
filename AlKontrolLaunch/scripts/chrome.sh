#!/bin/sh
# Chromium in the cloud container: no GPU, so WebGL2 goes through SwiftShader.
exec /opt/pw-browsers/chromium-1243/chrome-linux64/chrome --no-sandbox --use-angle=swiftshader --enable-unsafe-swiftshader --ignore-gpu-blocklist "$@"
