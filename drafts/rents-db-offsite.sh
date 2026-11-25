#!/bin/bash
# Copies the nightly rents.ma database backups to the Hetzner Storage Box (off the server),
# keeps 30 days there (by the date in the file name), never fewer than the 10 newest copies.
set -euo pipefail

BOX="uXXXXXX@uXXXXXX.your-storagebox.de"   # <- your Storage Box user and host
KEY=/root/.ssh/storagebox                    # key created for the Storage Box only
LOCAL=/var/backups/rents-db
REMOTE=rents-db
KEEP_DAYS=30
KEEP_MIN=10

SSH="ssh -p 23 -i $KEY -o BatchMode=yes -o ConnectTimeout=20"

newest=$(ls -1t "$LOCAL"/rents-*.sql.gz 2>/dev/null | head -1 || true)
if [ -z "$newest" ] || [ "$(stat -c %s "$newest")" -lt 1024 ]; then
  echo "$(date '+%F %T') FAILED: no recent backup in $LOCAL (nothing copied, nothing deleted)"; exit 1
fi

$SSH "$BOX" mkdir -p "$REMOTE" >/dev/null 2>&1 || true

# 1. Copy backups not yet on the box (never overwrites, never deletes on the box)
rsync -a --ignore-existing -e "$SSH" "$LOCAL"/rents-*.sql.gz "$BOX:$REMOTE/"

# 2. Check the newest one arrived complete (same size)
remote_size=$($SSH "$BOX" ls -l "$REMOTE/$(basename "$newest")" | awk '{print $5}')
local_size=$(stat -c %s "$newest")
if [ "$remote_size" != "$local_size" ]; then
  echo "$(date '+%F %T') FAILED: $(basename "$newest") size on box ($remote_size) differs from server ($local_size)"; exit 1
fi

# 3. Remove copies older than KEEP_DAYS on the box, keeping at least the KEEP_MIN newest
cutoff=$(date -d "-$KEEP_DAYS days" +%F)
mapfile -t files < <($SSH "$BOX" ls -1 "$REMOTE" | grep -E '^rents-[0-9]{4}-[0-9]{2}-[0-9]{2}-[0-9]{4}\.sql\.gz$' | sort)
count=${#files[@]}
removed=0
for f in "${files[@]}"; do
  [ $((count - removed)) -le $KEEP_MIN ] && break
  day=${f:6:10}
  if [[ "$day" < "$cutoff" ]]; then
    $SSH "$BOX" rm "$REMOTE/$f" && removed=$((removed + 1))
  fi
done

echo "$(date '+%F %T') OK copied up to $(basename "$newest") ($local_size bytes), $((count - removed)) copies on the box, $removed old removed"
