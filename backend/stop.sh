#!/usr/bin/env bash
# Para o backend. No servidor (Linux) para o serviço cidade360; não encerra programas de outros sistemas.
set -euo pipefail
cd "$(dirname "$0")"
PASTA="$(pwd -P)"

if [ "$(uname)" = Linux ] && [ -f /etc/systemd/system/cidade360.service ]; then
  systemctl stop cidade360
  echo "Serviço cidade360 parado."
fi

# Só os processos Java que rodam a partir desta pasta (os iniciados pelo start.sh)
desta_pasta() {
  local p
  for p in $(pgrep java || true); do
    if [ "$(lsof -a -p "$p" -d cwd -Fn 2>/dev/null | sed -n 's/^n//p')" = "$PASTA" ]; then echo "$p"; fi
  done
}
PIDS="$(desta_pasta)"
if [ -n "$PIDS" ]; then
  kill $PIDS 2>/dev/null || true
  for _ in $(seq 15); do [ -z "$(desta_pasta)" ] && break; sleep 1; done
  RESTO="$(desta_pasta)"
  if [ -n "$RESTO" ]; then kill -9 $RESTO 2>/dev/null || true; fi
  echo "Backend parado."
else
  echo "Nenhum backend iniciado por esta pasta."
fi
rm -f backend.pid
