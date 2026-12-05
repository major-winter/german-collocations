#!/bin/sh
# Runs on the production VM from root's crontab (decision #134):
#   17 3 * * * /root/german-collocations/ops/backup-usage-counts.sh >> /root/backups/backup.log 2>&1
# Dumps usage_counts, the #71 baseline and the only data on the VM that
# cannot be rebuilt from the corpus, into /root/backups, and keeps 30 days.
# ops/pull-backups.sh copies the dumps to the laptop.
set -eu
PATH=/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin

dir=/root/backups
mkdir -p "$dir"
out="$dir/usage_counts-$(date -u +%Y-%m-%d).sql"

docker exec collocations-db pg_dump -U app -d collocations --data-only -t usage_counts > "$out.tmp"
mv "$out.tmp" "$out"
find "$dir" -name 'usage_counts-*.sql' -mtime +30 -delete
echo "$(date -u +%FT%TZ) wrote $out ($(grep -c '^[0-9]' "$out") rows)"
