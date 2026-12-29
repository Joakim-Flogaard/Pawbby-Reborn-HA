#!/bin/sh
set -e

node /addon/import.mjs

# Sign sessions with a secret of this installation instead of the app's public default
if [ ! -s /data/session_password ]; then
  (umask 077 && node -p 'crypto.randomBytes(32).toString("hex")' > /data/session_password)
fi
SESSION_PASSWORD="$(cat /data/session_password)"
export SESSION_PASSWORD

cd /app/web
npx prisma db push
exec node .output/server/index.mjs
