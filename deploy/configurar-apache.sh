#!/usr/bin/env bash
# Configura o Apache e o certificado HTTPS do Cidade360. Não mexe nos outros sites do servidor.
#
# Ubuntu ou Debian, como root, com o DNS já apontado:
#   deploy/configurar-apache.sh cidade360.primety.com.br 10.1.1.165:8095
#
# O segundo valor é o IP:PORTA do backend. Sem ele, usa o backend desta máquina.
# As escolhas ficam em /etc/cidade360-frontend.env: depois, basta rodar sem nada.
set -euo pipefail
AQUI="$(cd "$(dirname "$0")" && pwd)"
APP=cidade360
WWW=/var/www/$APP
CONFIG=/etc/$APP-frontend.env
# O Apache usa o primeiro arquivo, em ordem alfabética, como site padrão: este nome evita tomar o lugar de outro
SITE=primecidade360
CONF=/etc/apache2/sites-available/$SITE.conf
ok()    { printf '✔ %s\n' "$*"; }
info()  { printf '→ %s\n' "$*"; }
aviso() { printf '! %s\n' "$*"; }
erro()  { printf '✘ %s\n' "$*" >&2; exit 1; }

[ "$(id -u)" = 0 ] || erro "Rode como root (sudo)"
DOMINIO=""; BACKEND=""
[ -f "$CONFIG" ] && . "$CONFIG"
DOMINIO="${1:-$DOMINIO}"; BACKEND="${2:-$BACKEND}"
if [ -z "$BACKEND" ]; then
  # Porta escolhida pelo instalar-backend.sh, quando o backend está nesta máquina
  PORTA="$(sed -n 's/^SERVER_PORT=//p' /etc/$APP.env 2>/dev/null | tail -1 || true)"
  BACKEND="127.0.0.1:${PORTA:-8095}"
fi
[[ "$DOMINIO" =~ ^[a-z0-9-]+(\.[a-z0-9-]+)+$ ]] || erro "Informe o endereço do site. Exemplo: $0 cidade360.primety.com.br"
[[ "$BACKEND" =~ ^[A-Za-z0-9.-]+:[0-9]+$ ]] || erro "Backend inválido: $BACKEND. Use IP:PORTA"
[ -f "$AQUI/apache.conf" ] || erro "Falta o arquivo apache.conf ao lado deste script"

export DEBIAN_FRONTEND=noninteractive
faltam=()
command -v apache2ctl >/dev/null || faltam+=(apache2)
for p in certbot curl; do command -v $p >/dev/null || faltam+=("$p"); done
if [ ${#faltam[@]} -gt 0 ]; then
  info "Instalando ${faltam[*]}"
  apt-get update -qq; apt-get install -y -qq "${faltam[@]}"
fi

info "Apache: $DOMINIO, com o backend em $BACKEND"
apache2ctl configtest 2>/dev/null || erro "O Apache já estava com erro antes de eu mexer. Veja: apache2ctl configtest"
OUTRO="$(grep -lE "^[[:space:]]*Server(Name|Alias)[[:space:]].*\b${DOMINIO//./\\.}\b" /etc/apache2/sites-enabled/*.conf 2>/dev/null | grep -v "/$SITE.conf$" || true)"
[ -z "$OUTRO" ] || erro "O endereço $DOMINIO já está em outro arquivo: $OUTRO"

install -d -m 755 "$WWW" /var/www/letsencrypt
MODULOS="ssl proxy proxy_http headers rewrite"
NOVOS=""
for m in $MODULOS; do [ -e "/etc/apache2/mods-enabled/$m.load" ] || NOVOS="$NOVOS $m"; done
[ -z "$NOVOS" ] || a2enmod -q $NOVOS >/dev/null

desfazer() {
  if [ -f "$CONF.anterior" ]; then cp "$CONF.anterior" "$CONF"
  else a2dissite -q "$SITE" >/dev/null; rm -f "$CONF"; fi
}
rm -f "$CONF.anterior"
if [ -f "$CONF" ]; then cp "$CONF" "$CONF.anterior"; fi
sed "s#@DOMINIO@#$DOMINIO#g; s#@BACKEND@#$BACKEND#g" "$AQUI/apache.conf" > "$CONF"
chmod 644 "$CONF"
a2ensite -q "$SITE" >/dev/null
if ! apache2ctl configtest 2>/dev/null; then
  desfazer
  erro "O Apache não aceitou a configuração nova, e ela foi desfeita. Os outros sites não foram afetados"
fi
# Recarregar não derruba os outros sites. Reiniciar só quando entrou módulo novo
if [ -n "$NOVOS" ]; then systemctl restart apache2; else systemctl reload apache2; fi
printf 'DOMINIO=%s\nBACKEND=%s\n' "$DOMINIO" "$BACKEND" > "$CONFIG"
ok "Configuração em $CONF"

if [ ! -f "/etc/letsencrypt/live/$DOMINIO/fullchain.pem" ]; then
  info "Certificado HTTPS"
  certbot certonly --webroot -w /var/www/letsencrypt --cert-name "$DOMINIO" -d "$DOMINIO" --non-interactive --agree-tos \
    --register-unsafely-without-email --deploy-hook "systemctl reload apache2" \
    || erro "O certificado não saiu. Confira se o DNS de $DOMINIO aponta para este servidor e se as portas 80 e 443 estão abertas, e rode de novo"
  apache2ctl configtest 2>/dev/null || { desfazer; systemctl reload apache2; erro "O Apache não aceitou o HTTPS, e a configuração foi desfeita"; }
  systemctl reload apache2
fi
ok "HTTPS ativo"

sleep 1
codigo() { curl -s -m 20 -o /dev/null -w '%{http_code}' "$1" || true; }
if [ -f "$WWW/index.html" ]; then
  C="$(codigo "https://$DOMINIO/")"
  [ "$C" = 200 ] || erro "O site respondeu $C. Veja: tail /var/log/apache2/cidade360-error.log"
  ok "Site no ar: https://$DOMINIO"
else
  aviso "Falta publicar o site em $WWW: rode atualizar-frontend.sh"
fi
C="$(codigo "https://$DOMINIO/api/v1/portal")"
if [ "$C" = 200 ]; then ok "Backend respondendo em $BACKEND"
else aviso "O backend em $BACKEND ainda não responde ($C): sem ele, não há login nem dados"; fi
