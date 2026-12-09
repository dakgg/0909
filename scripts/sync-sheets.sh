#!/usr/bin/env bash
set -euo pipefail

root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
source_name="${1:-production}"

usage() {
  printf 'Usage: %s [production|test]\n' "$0" >&2
  exit 2
}

if (( $# > 1 )); then
  usage
fi

case "$source_name" in
  production) config_dir="$root/env" ;;
  test) config_dir="$root/env/test" ;;
  *) usage ;;
esac

for file in sheet.json credentials.json; do
  if [[ ! -r "$config_dir/$file" ]]; then
    printf 'Missing SheetLoader configuration: %s\n' "$config_dir/$file" >&2
    exit 1
  fi
done

output_root="$root/.sheetloader-output"
mkdir -p "$output_root"
output_dir="$(mktemp -d "$output_root/$source_name.XXXXXX")"

SHEET_CONFIG_DIR="$config_dir" "$root/SheetLoader/run.sh" --output "$output_dir"
printf 'SheetLoader export: %s\n' "$output_dir"
