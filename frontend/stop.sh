#!/usr/bin/env bash
set -euo pipefail

PORT=5173

PIDS=$(lsof -ti tcp:$PORT 2>/dev/null || true)

if [ -z "$PIDS" ]; then
  echo "Nenhum processo rodando na porta $PORT."
  exit 0
fi

echo "Encerrando processo(s) na porta $PORT: $PIDS"
echo "$PIDS" | xargs kill -15

sleep 2

REMAINING=$(lsof -ti tcp:$PORT 2>/dev/null || true)
if [ -n "$REMAINING" ]; then
  echo "Forçando encerramento (SIGKILL)..."
  echo "$REMAINING" | xargs kill -9
fi

echo "Frontend parado."
