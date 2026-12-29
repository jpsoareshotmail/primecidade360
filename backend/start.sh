#!/usr/bin/env bash
# No servidor (Linux): compila se o código mudou, coloca no ar e reinicia o serviço cidade360. No computador de desenvolvimento: roda o código desta pasta.
set -euo pipefail
cd "$(dirname "$0")"

if [ "$(uname)" = Linux ] && [ -z "${DEV:-}" ]; then
  if [ ! -f /etc/systemd/system/cidade360.service ]; then
    echo "O backend ainda não foi instalado neste servidor. Use o pacote gerado pelo deploy/empacotar.sh:"
    echo "  tar xzf cidade360-backend_*.tar.gz && cd cidade360-backend_*/ && ./instalar-backend.sh ENDERECO_DO_SITE"
    echo "(Para rodar o código desta pasta, em desenvolvimento: DEV=1 ./start.sh)"
    exit 1
  fi
  [ "$(id -u)" = 0 ] || { echo "Rode como root (sudo ./start.sh)"; exit 1; }
  NO_AR=/opt/cidade360/cidade360.jar
  NOVO=target/primecidade360-backend-1.0.0-SNAPSHOT.jar

  # Código mais novo que a última compilação: compila antes. Se falhar, o que está no ar não muda
  if [ ! -f "$NOVO" ] || [ -n "$(find src pom.xml -newer "$NOVO" | head -1)" ]; then
    echo "Compilando..."
    mvn -q -DskipTests package || { echo "A compilação falhou. A versão que está no ar não mudou"; exit 1; }
  fi

  # O serviço não roda do target: compilar de novo com ele ligado poderia derrubá-lo
  TROCOU=""
  if ! cmp -s "$NOVO" "$NO_AR"; then
    echo "Colocando no ar a versão nova: $(git log -1 --format='%h %s' 2>/dev/null || true)"
    if [ -f "$NO_AR" ]; then cp -p "$NO_AR" "$NO_AR.anterior"; fi
    install -m 644 "$NOVO" "$NO_AR.novo"
    mv "$NO_AR.novo" "$NO_AR"
    TROCOU=1
  else
    echo "O que está no ar já é o que está no target. Reiniciando"
  fi

  valor() { sed -n "s/^$1=//p" /etc/cidade360.env | tail -1; }
  URL="http://$(valor SERVER_ADDRESS):$(valor SERVER_PORT)"
  subiu() {
    systemctl restart cidade360 || true
    for _ in $(seq 90); do
      if curl -sf -m 5 "$URL/api/v1/portal" >/dev/null; then return 0; fi
      sleep 1
    done
    return 1
  }
  if subiu; then echo "Backend no ar em $URL"; exit 0; fi
  echo "O backend não respondeu. Fim do log:"
  journalctl -u cidade360 -n 30 --no-pager || true
  if [ -n "$TROCOU" ] && [ -f "$NO_AR.anterior" ]; then
    echo "Voltando para a versão anterior..."
    cp -p "$NO_AR.anterior" "$NO_AR"
    if subiu; then echo "A versão anterior está no ar em $URL. A nova não foi usada"; fi
  fi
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
