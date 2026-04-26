#!/usr/bin/env bash
# Entrypoint for both Django microservices.
# - Waits for Postgres
# - Runs migrations + sample data load (only on the auth service to avoid races)
# - Starts gunicorn
set -e

SERVICE_NAME="${SERVICE_NAME:-auth}"
DB_HOST="${DB_HOST:-postgres}"
DB_PORT="${DB_PORT:-5432}"

echo "[entrypoint] Starting service: $SERVICE_NAME"

if [ "${DB_ENGINE:-postgres}" = "postgres" ]; then
    echo "[entrypoint] Waiting for Postgres at ${DB_HOST}:${DB_PORT}..."
    python - <<'PY'
import os, socket, time, sys
host = os.environ.get("DB_HOST", "postgres")
port = int(os.environ.get("DB_PORT", "5432"))
deadline = time.time() + 60
while time.time() < deadline:
    try:
        with socket.create_connection((host, port), timeout=2):
            print(f"[entrypoint] Postgres is up at {host}:{port}")
            sys.exit(0)
    except OSError:
        time.sleep(1)
print("[entrypoint] Timed out waiting for Postgres", file=sys.stderr)
sys.exit(1)
PY
fi

# Only the auth service runs migrations and seeds the DB. Both services share
# the same Postgres database, so doing this once is enough.
if [ "$SERVICE_NAME" = "auth" ] && [ "${RUN_MIGRATIONS:-1}" = "1" ]; then
    echo "[entrypoint] Running migrations and seeding data..."
    python manage.py migrate --noinput
    if [ "${LOAD_SAMPLE_DATA:-1}" = "1" ]; then
        python setup.py || echo "[entrypoint] setup.py finished with warnings (already seeded?)"
    fi
fi

python manage.py collectstatic --noinput >/dev/null 2>&1 || true

echo "[entrypoint] Launching gunicorn..."
exec gunicorn config.wsgi:application \
    --bind 0.0.0.0:8000 \
    --workers "${GUNICORN_WORKERS:-2}" \
    --access-logfile - \
    --error-logfile -
