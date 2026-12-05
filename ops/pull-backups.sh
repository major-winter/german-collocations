#!/bin/sh
# Runs on the laptop (decision #134): copies the production VM's daily
# usage_counts dumps off the box. Run it now and then; the VM keeps 30 days.
#
# Restore one day's dump into production (it replaces the table's rows):
#   ssh root@139.162.13.171 'docker exec -i collocations-db psql -U app -d collocations \
#     -v ON_ERROR_STOP=1 -1 -c "TRUNCATE usage_counts" -f -' < usage_counts-YYYY-MM-DD.sql
set -eu

dest="${1:-$HOME/Backups/german-collocations}"
mkdir -p "$dest"
scp -q 'root@139.162.13.171:/root/backups/usage_counts-*.sql' "$dest/"
echo "copied to $dest; newest: $(ls "$dest" | tail -1)"
