#!/bin/sh
set -eu

source_plist="$SCRIPT_INPUT_FILE_1/GoogleService-Info.plist"
destination_plist="$SCRIPT_OUTPUT_FILE_0"

if [ ! -e "$source_plist" ]; then
    rm -f "$destination_plist"
    exit 0
fi

for key in BUNDLE_ID GOOGLE_APP_ID PROJECT_ID API_KEY; do
    if ! value=$(/usr/libexec/PlistBuddy -c "Print :$key" "$source_plist" 2>/dev/null) || [ -z "$value" ]; then
        echo "error: GoogleService-Info.plist is missing $key." >&2
        exit 1
    fi
    if [ "$key" = BUNDLE_ID ] && [ "$value" != "$PRODUCT_BUNDLE_IDENTIFIER" ]; then
        echo "error: GoogleService-Info.plist BUNDLE_ID does not match PRODUCT_BUNDLE_IDENTIFIER." >&2
        exit 1
    fi
done

cp "$source_plist" "$destination_plist"
