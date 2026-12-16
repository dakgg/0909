#!/bin/sh
set -eu

cd "$(dirname "$0")/.."

# Use an installed Xcode app when xcode-select still points at the CLI tools.
if [ -z "${DEVELOPER_DIR:-}" ] && [ "$(xcode-select -p 2>/dev/null || true)" = /Library/Developer/CommandLineTools ] && [ -d /Applications/Xcode.app/Contents/Developer ]; then
  export DEVELOPER_DIR=/Applications/Xcode.app/Contents/Developer
fi

(cd ios && pod install)
set -- ios/*.xcworkspace
if [ "$#" -ne 1 ] || [ ! -d "$1" ]; then
  printf '%s\n' 'Expected one Expo-generated iOS workspace.' >&2
  exit 1
fi
workspace=$1
name=${workspace##*/}
scheme=${name%.xcworkspace}
derived=.build/ios-expo/derived

xcodebuild -workspace "$workspace" -scheme "$scheme" -configuration Release \
  -sdk iphonesimulator -destination 'generic/platform=iOS Simulator' \
  -derivedDataPath "$derived" CODE_SIGNING_ALLOWED=NO build

set -- "$derived"/Build/Products/Release-iphonesimulator/*.app
if [ "$#" -ne 1 ] || [ ! -d "$1" ]; then
  printf '%s\n' 'Expected one React Native simulator app.' >&2
  exit 1
fi
app=$1
test -f "$app/main.jsbundle"
test "$(/usr/libexec/PlistBuddy -c 'Print :UIDeviceFamily:0' "$app/Info.plist")" = 1
if /usr/libexec/PlistBuddy -c 'Print :UIDeviceFamily:1' "$app/Info.plist" >/dev/null 2>&1; then
  printf '%s\n' 'The simulator app must target iPhone only.' >&2
  exit 1
fi
ditto "$app" .build/ios-expo/Gonggumoah.app
printf '%s\n' 'iPhone simulator app: .build/ios-expo/Gonggumoah.app'
