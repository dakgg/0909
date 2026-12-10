#!/bin/sh
set -eu

cd "$(dirname "$0")/.."

# Use an installed Xcode app when xcode-select still points at the CLI tools.
if [ -z "${DEVELOPER_DIR:-}" ] && [ "$(xcode-select -p 2>/dev/null || true)" = /Library/Developer/CommandLineTools ] && [ -d /Applications/Xcode.app/Contents/Developer ]; then
  export DEVELOPER_DIR=/Applications/Xcode.app/Contents/Developer
fi

xcodebuild -project ios/App/App.xcodeproj -scheme App -configuration Debug \
  -sdk iphonesimulator -destination 'generic/platform=iOS Simulator' \
  -derivedDataPath .build/ios CODE_SIGNING_ALLOWED=NO build

app=.build/ios/Build/Products/Debug-iphonesimulator/App.app
test -f "$app/public/index.html"
test "$(/usr/libexec/PlistBuddy -c 'Print :UIDeviceFamily:0' "$app/Info.plist")" = 1
if /usr/libexec/PlistBuddy -c 'Print :UIDeviceFamily:1' "$app/Info.plist" >/dev/null 2>&1; then
  printf '%s\n' 'The simulator app must target iPhone only.' >&2
  exit 1
fi
printf 'iPhone simulator app: %s\n' "$app"
