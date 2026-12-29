#!/usr/bin/env bash
# Instala ou atualiza o Cidade360 em um servidor Ubuntu ou Debian com Apache.
#
# Uso, como root, dentro da pasta do pacote:   ./instalar.sh demo.exemplo.com.br
#
# Primeira vez: cria o banco com os dados do pacote. Se o banco já existe, os dados dele são mantidos e só o
# sistema é atualizado. Pode rodar no mesmo servidor de outros sites: não mexe nos outros.
set -euo pipefail
umask 077
AQUI="$(cd "$(dirname "$0")" && pwd)"
DOMINIO="${1:-}"
APP=cidade360
ENVF=/etc/$APP.env
WWW=/var/www/$APP
ok()   { printf '✔ %s\n' "$*"; }
info() { printf '→ %s\n' "$*"; }
erro() { printf '✘ %s\n' "$*" >&2; exit 1; }

[ "$(id -u)" = 0 ] || erro "Rode como root (sudo ./instalar.sh $DOMINIO)"
[[ "$DOMINIO" =~ ^[a-z0-9-]+(\.[a-z0-9-]+)+$ ]] || erro "Informe o endereço do site. Exemplo: ./instalar.sh demo.exemplo.com.br"
for f in cidade360.jar site/index.html banco.sql.gz cidade.env apache.conf cidade360.service; do
  [ -e "$AQUI/$f" ] || erro "Falta $f no pacote"
done

info "Programas necessários"
export DEBIAN_FRONTEND=noninteractive
faltam=()
command -v apache2 >/dev/null || faltam+=(apache2)
command -v psql >/dev/null && [ -d /etc/postgresql ] || faltam+=(postgresql postgresql-contrib)
command -v certbot >/dev/null || faltam+=(certbot)
command -v curl >/dev/null || faltam+=(curl)
command -v openssl >/dev/null || faltam+=(openssl)
JAVA="$(ls -d /usr/lib/jvm/*21*/bin/java 2>/dev/null | head -1 || true)"
[ -n "$JAVA" ] || faltam+=(openjdk-21-jre-headless)
if [ ${#faltam[@]} -gt 0 ]; then apt-get update -qq; apt-get install -y -qq "${faltam[@]}"; fi
JAVA="$(ls -d /usr/lib/jvm/*21*/bin/java 2>/dev/null | head -1 || true)"
[ -n "$JAVA" ] || erro "Java 21 não encontrado em /usr/lib/jvm"
systemctl start postgresql
sql() { (cd / && runuser -u postgres -- psql -v ON_ERROR_STOP=1 -qAt "$@"); }
sql -c 'select 1' >/dev/null || erro "O PostgreSQL deste servidor não respondeu"
PGPORTA="$(sql -c 'show port')"
ok "Java 21, Apache e PostgreSQL"

if [ ! -f "$ENVF" ]; then
  info "Configuração"
  PORTA=8095
  while ss -ltnH "sport = :$PORTA" | grep -q .; do PORTA=$((PORTA + 1)); done
  read -rsp "Senha do e-mail noreply@primety.com.br: " MAIL; echo
  [ -n "$MAIL" ] || erro "Sem a senha do e-mail os códigos de acesso não são enviados"
  case "$MAIL" in *"'"*) erro "A senha do e-mail não pode ter aspas simples" ;; esac
  {
    cat "$AQUI/cidade.env"
    echo "SERVER_ADDRESS=127.0.0.1"
    echo "SERVER_PORT=$PORTA"
    echo "DB_URL=jdbc:postgresql://127.0.0.1:$PGPORTA/$APP"
    echo "DB_USER=$APP"
    echo "DB_PASSWORD=$(openssl rand -hex 24)"
    echo "JWT_SECRET=$(openssl rand -hex 48)"
    echo "MAIL_PASS='$MAIL'"
    echo "APP_BASE_URL=https://$DOMINIO"
    echo "LOGGING_LEVEL_BR_COM_PRIMECIDADE360=INFO"
  } > "$ENVF.novo"
  mv "$ENVF.novo" "$ENVF"
fi
valor() { sed -n "s/^$1=//p" "$ENVF" | tail -1; }
PORTA="$(valor SERVER_PORT)"
ok "Configuração em $ENVF"

SENHA_ARQ=/root/$APP-senha-de-teste.txt
if [ -z "$(sql -c "select 1 from pg_database where datname='$APP'")" ]; then
  info "Criando o banco com os dados do pacote"
  SENHA_DB="$(valor DB_PASSWORD)"
  if [ -z "$(sql -c "select 1 from pg_roles where rolname='$APP'")" ]; then sql -c "create role $APP login"; fi
  echo "alter role $APP password '$SENHA_DB'" | sql
  LOC=C.UTF-8
  for l in pt_BR.utf8 en_US.utf8; do locale -a | grep -qx "$l" && LOC="$l"; done
  # Restaura com outro nome e só renomeia no fim: se algo falhar, dá para rodar de novo
  sql -c "drop database if exists ${APP}_novo"
  sql -c "create database ${APP}_novo owner $APP template template0 encoding 'UTF8' lc_collate '$LOC' lc_ctype '$LOC'"
  gunzip -c "$AQUI/banco.sql.gz" | PGPASSWORD="$SENHA_DB" psql -h 127.0.0.1 -p "$PGPORTA" -U "$APP" -d "${APP}_novo" -v ON_ERROR_STOP=1 -q --single-transaction >/dev/null
  # A senha de demonstração está no código publicado: não pode valer em um endereço aberto na internet
  SENHA_TESTE="$(openssl rand -base64 12 | tr -d '/+=' | cut -c1-12)@7a"
  echo "create extension pgcrypto;
    update usuarios set senha_hash = crypt('$SENHA_TESTE', gen_salt('bf', 10))
     where senha_hash is not null and senha_hash = crypt('admin@123', senha_hash);
    drop extension pgcrypto;" | sql -d "${APP}_novo"
  echo "$SENHA_TESTE" > "$SENHA_ARQ"
  sql -c "alter database ${APP}_novo rename to $APP"
  ok "Banco criado"
else
  ok "O banco já existe: dados mantidos"
fi

info "Sistema"
id "$APP" >/dev/null 2>&1 || useradd -r -s /usr/sbin/nologin "$APP"
install -d -m 755 "/opt/$APP"
[ -f "/opt/$APP/$APP.jar" ] && cp -p "/opt/$APP/$APP.jar" "/opt/$APP/$APP.jar.anterior"
install -m 644 "$AQUI/cidade360.jar" "/opt/$APP/$APP.jar"
sed "s#@JAVA@#$JAVA#" "$AQUI/cidade360.service" > "/etc/systemd/system/$APP.service"
chmod 644 "/etc/systemd/system/$APP.service"
systemctl daemon-reload
systemctl enable -q "$APP"
systemctl restart "$APP"
for _ in $(seq 90); do curl -sf "http://127.0.0.1:$PORTA/actuator/health" >/dev/null && break; sleep 1; done
curl -sf "http://127.0.0.1:$PORTA/actuator/health" >/dev/null || erro "O sistema não iniciou. Veja: journalctl -u $APP -n 50"
ok "Sistema no ar na porta interna $PORTA"

info "Site"
rm -rf "$WWW.novo"; cp -R "$AQUI/site" "$WWW.novo"
find "$WWW.novo" -type d -exec chmod 755 {} +; find "$WWW.novo" -type f -exec chmod 644 {} +
rm -rf "$WWW.anterior"; [ -d "$WWW" ] && mv "$WWW" "$WWW.anterior"
mv "$WWW.novo" "$WWW"
install -d -m 755 /var/www/letsencrypt
a2enmod -q ssl proxy proxy_http headers rewrite >/dev/null
CONF="/etc/apache2/sites-available/$APP.conf"
[ -f "$CONF" ] && cp "$CONF" "$CONF.anterior"
sed "s#@DOMINIO@#$DOMINIO#g; s#@PORTA@#$PORTA#g" "$AQUI/apache.conf" > "$CONF"; chmod 644 "$CONF"
a2ensite -q "$APP" >/dev/null
if ! apache2ctl configtest 2>/dev/null; then
  a2dissite -q "$APP" >/dev/null
  erro "A configuração do Apache não foi aceita e o site novo ficou desligado. Veja: apache2ctl configtest"
fi
systemctl restart apache2

if [ ! -f "/etc/letsencrypt/live/$DOMINIO/fullchain.pem" ]; then
  info "Certificado HTTPS"
  certbot certonly --webroot -w /var/www/letsencrypt -d "$DOMINIO" --non-interactive --agree-tos --register-unsafely-without-email \
    --deploy-hook "systemctl reload apache2" \
    || erro "O certificado não saiu. Aponte o DNS de $DOMINIO para este servidor, libere as portas 80 e 443 e rode de novo"
  systemctl reload apache2
fi
CODIGO="$(curl -s -o /dev/null -w '%{http_code}' "https://$DOMINIO/api/v1/portal" || true)"
[ "$CODIGO" = 200 ] || erro "O site respondeu $CODIGO. Veja: tail /var/log/apache2/$APP-error.log"
ok "Site no ar: https://$DOMINIO"
if [ -f "$SENHA_ARQ" ]; then
  echo
  echo "Contas de teste (as que usavam admin@123): a senha nova está em $SENHA_ARQ"
  echo "As outras contas continuam com a senha de sempre."
fi
