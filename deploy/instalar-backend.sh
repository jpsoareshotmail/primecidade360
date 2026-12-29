#!/usr/bin/env bash
# Instala ou atualiza o backend do Cidade360 (Ubuntu ou Debian). O site fica com o atualizar-frontend.sh.
#
# Uso, como root, dentro da pasta do pacote:   ./instalar-backend.sh cidade360.primety.com.br
#
# Na primeira vez pergunta onde ficam o banco e o site, e leva os dados do pacote para o banco vazio.
# Se o banco já tem dados, eles são mantidos e só o sistema é atualizado. Não mexe nos outros sistemas da máquina.
set -euo pipefail
umask 077
AQUI="$(cd "$(dirname "$0")" && pwd)"
DOMINIO="${1:-}"
APP=cidade360
ENVF=/etc/$APP.env
SENHA_ARQ=/root/$APP-senha-de-teste.txt
ok()    { printf '✔ %s\n' "$*"; }
info()  { printf '→ %s\n' "$*"; }
aviso() { printf '! %s\n' "$*"; }
erro()  { printf '✘ %s\n' "$*" >&2; exit 1; }
valor() { sed -n "s/^$1=//p" "$ENVF" | tail -1; }

[ "$(id -u)" = 0 ] || erro "Rode como root (sudo)"
for f in cidade360.jar banco.sql.gz cidade.env cidade360.service; do [ -e "$AQUI/$f" ] || erro "Falta $f no pacote"; done
if [ ! -f "$ENVF" ]; then
  [[ "$DOMINIO" =~ ^[a-z0-9-]+(\.[a-z0-9-]+)+$ ]] || erro "Informe o endereço do site. Exemplo: ./instalar-backend.sh cidade360.primety.com.br"
  LIVRE="$(awk '/MemAvailable/ {print int($2/1024)}' /proc/meminfo)"
  [ "$LIVRE" -ge 1000 ] || erro "Só há $LIVRE MB de memória livre. O sistema precisa de 1000 MB para não prejudicar os outros da máquina"
fi

info "Programas necessários"
export DEBIAN_FRONTEND=noninteractive
java21() { ls -d /usr/lib/jvm/*21*/bin/java 2>/dev/null | head -1 || true; }
faltam=()
command -v psql >/dev/null || faltam+=(postgresql-client)
for p in curl openssl; do command -v $p >/dev/null || faltam+=("$p"); done
[ -n "$(java21)" ] || faltam+=(openjdk-21-jre-headless)
if [ ${#faltam[@]} -gt 0 ]; then
  # Os outros sistemas da máquina usam /usr/bin/java: a versão padrão deles não pode mudar
  JAVA_ANTES="$(readlink -f /usr/bin/java 2>/dev/null || true)"
  apt-get update -qq; apt-get install -y -qq "${faltam[@]}"
  if [ -n "$JAVA_ANTES" ] && [ -x "$JAVA_ANTES" ] && [ "$(readlink -f /usr/bin/java)" != "$JAVA_ANTES" ]; then
    update-alternatives --set java "$JAVA_ANTES" >/dev/null
    ok "O Java padrão da máquina continua o mesmo"
  fi
fi
JAVA="$(java21)"
[ -n "$JAVA" ] || erro "Java 21 não encontrado em /usr/lib/jvm"

if [ ! -f "$ENVF" ]; then
  info "Configuração"
  read -rp "IP da máquina do banco (Enter se for esta): " DB_HOST; DB_HOST="${DB_HOST:-127.0.0.1}"
  read -rsp "Senha do usuário $APP no banco: " DB_SENHA; echo
  read -rp "IP interno da máquina do site, a do Apache (Enter se for esta): " SITE; SITE="${SITE:-127.0.0.1}"
  read -rsp "Senha do e-mail noreply@primety.com.br: " MAIL; echo
  [ -n "$DB_SENHA" ] && [ -n "$MAIL" ] || erro "As duas senhas são obrigatórias"
  case "$DB_SENHA$MAIL" in *"'"*) erro "As senhas não podem ter aspas simples" ;; esac
  PRIVADO='^(127\.|10\.|192\.168\.|172\.(1[6-9]|2[0-9]|3[01])\.)[0-9.]+$'
  [[ "$SITE" =~ $PRIVADO ]] || erro "$SITE não é um IP interno. O backend não deve ficar aberto na internet"
  # Atende só no endereço da rede interna que chega até o site
  ENDERECO=127.0.0.1
  if [ "$SITE" != 127.0.0.1 ]; then
    ENDERECO="$(ip -4 route get "$SITE" | sed -n 's/.* src \([0-9.]*\).*/\1/p' | head -1)"
    [[ "$ENDERECO" =~ $PRIVADO ]] || erro "Esta máquina não chega em $SITE pela rede interna"
  fi
  PORTA=8095
  while ss -ltnH "sport = :$PORTA" | grep -q .; do PORTA=$((PORTA + 1)); done
  PGPASSWORD="$DB_SENHA" psql -h "$DB_HOST" -U "$APP" -d "$APP" -qAt -c 'select 1' >/dev/null \
    || erro "Não consegui entrar no banco $APP em $DB_HOST. Confira se o banco e o usuário foram criados e se o pg_hba.conf aceita esta máquina"
  {
    cat "$AQUI/cidade.env"
    echo "SERVER_ADDRESS=$ENDERECO"
    echo "SERVER_PORT=$PORTA"
    echo "DB_URL=jdbc:postgresql://$DB_HOST:5432/$APP"
    echo "DB_USER=$APP"
    echo "DB_PASSWORD='$DB_SENHA'"
    echo "JWT_SECRET=$(openssl rand -hex 48)"
    echo "MAIL_PASS='$MAIL'"
    echo "APP_BASE_URL=https://$DOMINIO"
    echo "LOGGING_LEVEL_BR_COM_PRIMECIDADE360=INFO"
    echo "# IP da maquina do site"
    echo "SITE_IP=$SITE"
  } > "$ENVF.novo"
  mv "$ENVF.novo" "$ENVF"
fi
ENDERECO="$(valor SERVER_ADDRESS)"; PORTA="$(valor SERVER_PORT)"; SITE="$(valor SITE_IP)"
DB_HOST="$(valor DB_URL | sed -E 's#.*//([^:/]+).*#\1#')"
PGPASSWORD="$(valor DB_PASSWORD | sed "s/^'//; s/'$//")"; export PGPASSWORD
banco() { psql -h "$DB_HOST" -U "$APP" -d "$APP" -v ON_ERROR_STOP=1 -qAt "$@"; }
ok "Configuração em $ENVF"

TABELAS="$(banco -c "select count(*) from pg_tables where schemaname = 'public'")"
# Tabelas sem nenhum usuário nem pedido: o sistema subiu antes dos dados. Nada se perde ao recomeçar
LIMPAR=""
if [ "$TABELAS" != 0 ]; then
  [ -n "$(banco -c "select to_regclass('public.flyway_schema_history')")" ] \
    || erro "O banco $APP em $DB_HOST tem tabelas de outro sistema. Nada foi alterado"
  USADO=0
  for t in usuarios atendimentos; do
    if [ -n "$(banco -c "select to_regclass('public.$t')")" ]; then USADO=$((USADO + $(banco -c "select count(*) from $t"))); fi
  done
  if [ "$USADO" = 0 ]; then
    TABELAS=0; LIMPAR="drop owned by $APP cascade;"
    aviso "O banco só tinha tabelas vazias: elas serão refeitas com os dados do pacote"
  fi
fi
if [ "$TABELAS" = 0 ]; then
  info "Levando os dados do pacote para o banco"
  # A senha de demonstração está no código publicado: não pode valer em um endereço aberto na internet
  SENHA_TESTE="$(openssl rand -hex 6)@Aa7"
  echo "$SENHA_TESTE" > "$SENHA_ARQ"
  # Tudo em uma transação: se algo falhar, o banco fica como estava e dá para rodar de novo
  {
    echo "$LIMPAR"
    gunzip -c "$AQUI/banco.sql.gz"
    echo "create extension pgcrypto schema public;
      update public.usuarios set senha_hash = public.crypt('$SENHA_TESTE', public.gen_salt('bf', 10))
       where senha_hash is not null and senha_hash = public.crypt('admin@123', senha_hash);
      drop extension pgcrypto;"
  } | banco --single-transaction >/dev/null || erro "Os dados não foram gravados. O banco ficou como estava"
  ok "Dados gravados"
else
  ok "O banco já tem dados: mantidos"
fi

info "Sistema"
id "$APP" >/dev/null 2>&1 || useradd -r -s /usr/sbin/nologin "$APP"
install -d -m 755 "/opt/$APP"
if [ -f "/opt/$APP/$APP.jar" ]; then cp -p "/opt/$APP/$APP.jar" "/opt/$APP/$APP.jar.anterior"; fi
install -m 644 "$AQUI/cidade360.jar" "/opt/$APP/$APP.jar"
sed "s#@JAVA@#$JAVA#" "$AQUI/cidade360.service" > "/etc/systemd/system/$APP.service"
chmod 644 "/etc/systemd/system/$APP.service"
if [ "$SITE" != 127.0.0.1 ] && command -v ufw >/dev/null && ufw status | grep -q '^Status: active'; then
  ufw allow from "$SITE" to any port "$PORTA" proto tcp >/dev/null
  ok "Firewall: porta $PORTA aberta só para $SITE"
fi
systemctl daemon-reload
systemctl enable -q "$APP"
systemctl restart "$APP"
saude() { curl -sf -m 5 "http://$ENDERECO:$PORTA/api/v1/portal" >/dev/null; }
for _ in $(seq 90); do saude && break; sleep 1; done
saude || erro "O sistema não iniciou. Veja: journalctl -u $APP -n 50"
ok "Backend no ar em $ENDERECO:$PORTA"

echo
echo "Agora, na máquina do site:  deploy/atualizar-frontend.sh $(valor APP_BASE_URL | sed 's#https://##') $ENDERECO:$PORTA"
if [ -f "$SENHA_ARQ" ]; then
  echo "Contas de teste (as que usavam admin@123): a senha nova está em $SENHA_ARQ. As outras continuam com a senha de sempre."
fi
