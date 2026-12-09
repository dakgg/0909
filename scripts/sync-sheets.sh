#!/usr/bin/env bash
set -euo pipefail

if (( $# != 0 )); then
  printf 'Usage: %s\n' "$0" >&2
  exit 2
fi

root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
config_dir="$root/env"

for file in sheet.json credentials.json; do
  if [[ ! -r "$config_dir/$file" ]]; then
    printf 'Missing SheetLoader configuration: %s\n' "$config_dir/$file" >&2
    exit 1
  fi
done

output_root="$root/.sheetloader-output"
mkdir -p "$output_root"
output_dir="$(mktemp -d "$output_root/production.XXXXXX")"

SHEET_CONFIG_DIR="$config_dir" "$root/SheetLoader/run.sh" --output "$output_dir"
printf 'SheetLoader export: %s\n' "$output_dir"
