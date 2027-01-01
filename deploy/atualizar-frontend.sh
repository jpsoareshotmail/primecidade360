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
  # Um "npm install" rodado aqui altera este arquivo e trava o pull. Vale sempre o do GitHub
  git -C "$REPO" checkout -q -- frontend/package-lock.json
  git -C "$REPO" pull --ff-only
fi
ok "Versão: $(git -C "$REPO" log -1 --format='%h %s')"

info "Compilando"
cd "$REPO/frontend"
rm -rf dist
if npm ci --no-audit --no-fund --loglevel=error >/tmp/cidade360-npm.log 2>&1; then
  npm run build
else
  # Há servidores em que o "npm ci" recusa o arquivo de versões sem motivo. Compila em uma pasta limpa, fora do
  # projeto, com "npm install": usa as mesmas versões e não altera nada que o git acompanha
  info "O npm ci recusou a instalação (/tmp/cidade360-npm.log). Compilando em uma pasta limpa"
  LIMPA="$(mktemp -d)"; trap 'rm -rf "$LIMPA"' EXIT
  tar -C "$REPO/frontend" --exclude=./node_modules --exclude=./dist -cf - . | tar -C "$LIMPA" -xf -
  cd "$LIMPA"
  npm install --no-audit --no-fund --loglevel=error || erro "Os pacotes não foram instalados. O que está no ar não mudou"
  npm run build
fi
[ -f dist/index.html ] || erro "A compilação não gerou o site. O que está no ar não mudou"

info "Publicando"
mkdir -p "$(dirname "$WWW")"
rm -rf "$WWW.novo"; cp -R dist "$WWW.novo"
find "$WWW.novo" -type d -exec chmod 755 {} +; find "$WWW.novo" -type f -exec chmod 644 {} +
rm -rf "$WWW.anterior"; if [ -d "$WWW" ]; then mv "$WWW" "$WWW.anterior"; fi
mv "$WWW.novo" "$WWW"
ok "Arquivos em $WWW (versão anterior em $WWW.anterior)"

"$REPO/deploy/configurar-apache.sh" "$@"
