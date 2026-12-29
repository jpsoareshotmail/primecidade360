#!/usr/bin/env bash
# No servidor (Linux): reinicia o serviço cidade360. No computador de desenvolvimento: roda o código desta pasta.
set -euo pipefail
cd "$(dirname "$0")"

if [ "$(uname)" = Linux ] && [ -z "${DEV:-}" ]; then
  if [ ! -f /etc/systemd/system/cidade360.service ]; then
    echo "O backend ainda não foi instalado neste servidor. Use o pacote gerado pelo deploy/empacotar.sh:"
    echo "  tar xzf cidade360-backend_*.tar.gz && cd cidade360-backend_*/ && ./instalar-backend.sh ENDERECO_DO_SITE"
    echo "(Para rodar o código desta pasta, em desenvolvimento: DEV=1 ./start.sh)"
    exit 1
  fi
  systemctl restart cidade360
  valor() { sed -n "s/^$1=//p" /etc/cidade360.env | tail -1; }
  URL="http://$(valor SERVER_ADDRESS):$(valor SERVER_PORT)"
  for _ in $(seq 90); do
    if curl -sf -m 5 "$URL/api/v1/portal" >/dev/null; then echo "Backend no ar em $URL"; exit 0; fi
    sleep 1
  done
  echo "O backend não respondeu. Veja: journalctl -u cidade360 -n 50"
  exit 1
fi

PORT="${SERVER_PORT:-8080}"
./stop.sh
if lsof -ti "tcp:$PORT" -sTCP:LISTEN >/dev/null 2>&1; then
  echo "A porta $PORT está em uso por outro programa, e ele não foi encerrado:"
  lsof -nP -i "tcp:$PORT" -sTCP:LISTEN
  exit 1
fi
echo "Iniciando backend... (log em backend.log)"
nohup mvn spring-boot:run > backend.log 2>&1 &
PID=$!
echo $PID > backend.pid
for _ in $(seq 120); do
  if curl -sf -m 5 "http://localhost:$PORT/api/v1/portal" >/dev/null; then echo "Backend no ar em http://localhost:$PORT"; exit 0; fi
  if ! kill -0 $PID 2>/dev/null; then echo "O backend parou ao iniciar. Fim do log:"; tail -20 backend.log; exit 1; fi
  sleep 1
done
echo "O backend não respondeu em 2 minutos. Veja backend.log"
exit 1
