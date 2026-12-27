#!/usr/bin/env bash
set -euo pipefail

PORT=5173
LOG_FILE="frontend.log"
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"

cd "$SCRIPT_DIR"

# Para qualquer processo existente na porta antes de subir
PIDS=$(lsof -ti tcp:$PORT 2>/dev/null || true)
if [ -n "$PIDS" ]; then
  echo "Porta $PORT em uso. Encerrando processo(s): $PIDS"
  echo "$PIDS" | xargs kill -15
  sleep 2
  REMAINING=$(lsof -ti tcp:$PORT 2>/dev/null || true)
  [ -n "$REMAINING" ] && echo "$REMAINING" | xargs kill -9
fi

echo "Iniciando frontend... (log em $LOG_FILE)"
nohup npm run dev > "$LOG_FILE" 2>&1 &
echo $! > frontend.pid

echo "Aguardando aplicação subir na porta $PORT..."
for i in $(seq 1 20); do
  if lsof -ti tcp:$PORT > /dev/null 2>&1; then
    echo "Frontend iniciado! (PID: $(cat frontend.pid))"
    echo "URL:  http://localhost:$PORT"
    echo "Logs: tail -f $SCRIPT_DIR/$LOG_FILE"
    exit 0
  fi
  sleep 1
done

echo "Timeout: frontend não respondeu em 20s. Verifique $LOG_FILE"
exit 1
