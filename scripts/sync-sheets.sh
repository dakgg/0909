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
backup_dir="$staging_dir/previous"
csv_files=(deals.csv products.csv sellers.csv)
replacing=0

restore_csvs() {
  local file path
  for file in "${csv_files[@]}"; do
    if [[ ! -e "$staging_dir/$file" ]]; then
      rm -f -- "$output_root/$file" || return 1
    fi
  done
  for file in "$backup_dir"/*.csv; do
    path="$output_root/${file##*/}"
    if [[ ! -e "$path" && ! -L "$path" ]]; then
      mv -f -- "$file" "$path" || return 1
    fi
  done
}

cleanup() {
  local status=$?
  trap '' INT TERM
  if (( replacing )) && ! restore_csvs; then
    printf 'Cannot restore previous CSV files. Check the backup in %s.\n' "$backup_dir" >&2
    exit 1
  fi
  rm -rf -- "$staging_dir" || exit 1
  exit "$status"
}

umask 077
mkdir -p "$output_root"
if ! mkdir "$staging_dir"; then
  printf 'Cannot start SheetLoader export: %s is already in use or unavailable.\n' "$staging_dir" >&2
  exit 1
fi
trap cleanup EXIT
trap 'exit 130' INT
trap 'exit 143' TERM

if ! export_log="$(SHEET_CONFIG_DIR="$config_dir" "$root/SheetLoader/run.sh" --output "$staging_dir")"; then
  printf '%s\n' "$export_log" >&2
  exit 1
fi

node "$root/scripts/prepare-sheet-csv.mjs" "$staging_dir"

for file in "${csv_files[@]}"; do
  path="$output_root/$file"
  if [[ -e "$path" && ! -f "$path" && ! -L "$path" ]]; then
    printf 'Cannot replace %s with an exported CSV file.\n' "$path" >&2
    exit 1
  fi
done

shopt -s nullglob dotglob
previous_csvs=()
for path in "$output_root"/*.csv; do
  if [[ -f "$path" || -L "$path" ]]; then
    previous_csvs+=("$path")
  fi
done

mkdir "$backup_dir"
if (( ${#previous_csvs[@]} )); then
  cp -pP -- "${previous_csvs[@]}" "$backup_dir/"
fi

replacing=1
if (( ${#previous_csvs[@]} )); then
  rm -f -- "${previous_csvs[@]}"
fi
for file in "${csv_files[@]}"; do
  mv -f -- "$staging_dir/$file" "$output_root/$file"
done
replacing=0
printf 'SheetLoader export: %s\n' "$output_root"
