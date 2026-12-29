#!/usr/bin/env bash
# Publica o site (frontend) no servidor: baixa o código novo, compila e entrega pelo Apache.
#
# Ubuntu ou Debian, como root, dentro do projeto clonado no servidor:
#   Primeira vez:  deploy/atualizar-frontend.sh cidade360.primety.com.br [IP_DO_BACKEND:PORTA]
#   Depois:        deploy/atualizar-frontend.sh
#
# Sem o segundo valor, usa o backend desta máquina. As escolhas ficam em /etc/cidade360-frontend.env.
# SEM_PULL=1 compila o que já está na pasta, sem baixar do GitHub.
set -euo pipefail
REPO="$(cd "$(dirname "$0")/.." && pwd)"
APP=cidade360
WWW=/var/www/$APP
CONFIG=/etc/$APP-frontend.env
ok()    { printf '✔ %s\n' "$*"; }
info()  { printf '→ %s\n' "$*"; }
erro()  { printf '✘ %s\n' "$*" >&2; exit 1; }

[ "$(id -u)" = 0 ] || erro "Rode como root (sudo)"
[ -n "${1:-}" ] || [ -f "$CONFIG" ] || erro "Informe o endereço do site. Exemplo: $0 cidade360.primety.com.br"

info "Programas necessários"
export DEBIAN_FRONTEND=noninteractive
faltam=()
for p in curl git; do command -v $p >/dev/null || faltam+=("$p"); done
if [ ${#faltam[@]} -gt 0 ]; then apt-get update -qq; apt-get install -y -qq "${faltam[@]}"; fi
command -v node >/dev/null && command -v npm >/dev/null \
  || erro "Falta o Node 20. Instale: curl -fsSL https://deb.nodesource.com/setup_20.x | bash - && apt-get install -y nodejs"
[ "$(node -p 'process.versions.node.split(".")[0]')" -ge 20 ] || erro "O Node $(node -v) é antigo: precisa ser 20 ou mais novo"

if [ -z "${SEM_PULL:-}" ]; then
  info "Baixando a versão mais recente"
  git -C "$REPO" pull --ff-only
fi
ok "Versão: $(git -C "$REPO" log -1 --format='%h %s')"

info "Compilando"
cd "$REPO/frontend"
npm ci --no-audit --no-fund --loglevel=error
rm -rf dist
npm run build
[ -f dist/index.html ] || erro "A compilação não gerou o site. O que está no ar não mudou"

info "Publicando"
mkdir -p "$(dirname "$WWW")"
rm -rf "$WWW.novo"; cp -R dist "$WWW.novo"
find "$WWW.novo" -type d -exec chmod 755 {} +; find "$WWW.novo" -type f -exec chmod 644 {} +
rm -rf "$WWW.anterior"; if [ -d "$WWW" ]; then mv "$WWW" "$WWW.anterior"; fi
mv "$WWW.novo" "$WWW"
ok "Arquivos em $WWW (versão anterior em $WWW.anterior)"

"$REPO/deploy/configurar-apache.sh" "$@"
