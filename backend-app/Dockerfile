# Single Dockerfile used by both microservices.
# The same image is run twice with a different SERVICE_NAME env var:
#   SERVICE_NAME=auth   -> exposes /api/auth/* and /api/users/*
#   SERVICE_NAME=events -> exposes /api/events/*, /api/registrations/*, /api/dashboard/*, etc.
FROM python:3.11-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PIP_NO_CACHE_DIR=1

WORKDIR /app

# System deps for psycopg2-binary runtime
RUN apt-get update && apt-get install -y --no-install-recommends \
        libpq5 curl \
    && rm -rf /var/lib/apt/lists/*

COPY requirements.txt .
RUN pip install -r requirements.txt

COPY . .

EXPOSE 8000

# entrypoint.sh waits for Postgres, runs migrations only on the auth service,
# then starts gunicorn.
RUN chmod +x /app/entrypoint.sh
ENTRYPOINT ["/app/entrypoint.sh"]
