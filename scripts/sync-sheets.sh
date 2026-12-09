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

output_root="$root/data"
staging_dir="$output_root/.sync"
umask 077
mkdir -p "$output_root"
if ! mkdir "$staging_dir"; then
  printf 'Cannot start SheetLoader export: %s is already in use or unavailable.\n' "$staging_dir" >&2
  exit 1
fi
trap 'rm -rf -- "$staging_dir"' EXIT
trap 'exit 130' INT
trap 'exit 143' TERM

if ! export_log="$(SHEET_CONFIG_DIR="$config_dir" "$root/SheetLoader/run.sh" --output "$staging_dir")"; then
  printf '%s\n' "$export_log" >&2
  exit 1
fi

for file in deals.csv products.csv sellers.csv; do
  if [[ -f "$staging_dir/$file" ]]; then
    if ! cmp -s "$staging_dir/$file" "$output_root/$file"; then
      mv -f -- "$staging_dir/$file" "$output_root/$file"
    fi
  else
    # SheetLoader omits files for tabs with no data rows.
    rm -f -- "$output_root/$file"
  fi
done
printf 'SheetLoader export: %s\n' "$output_root"
