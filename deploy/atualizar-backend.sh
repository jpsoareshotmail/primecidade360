#!/usr/bin/env bash
# Atualiza o backend e o banco: baixa o código novo, compila, reinicia e, na demonstração, carrega o bairro do mapa do IPTU.
#
# Na máquina do backend, como root, dentro do projeto clonado:
#   deploy/atualizar-backend.sh
#
# As tabelas novas são criadas pelo próprio sistema ao iniciar. Pode rodar quantas vezes quiser.
# SEM_PULL=1 usa o que já está na pasta, sem baixar do GitHub.
set -euo pipefail
REPO="$(cd "$(dirname "$0")/.." && pwd)"
ENVF=/etc/cidade360.env
ok()    { printf '✔ %s\n' "$*"; }
info()  { printf '→ %s\n' "$*"; }
erro()  { printf '✘ %s\n' "$*" >&2; exit 1; }
valor() { sed -n "s/^$1=//p" "$ENVF" | tail -1 | sed "s/^'//; s/'$//"; }

# Em função: o git pull pode trocar este arquivo enquanto ele roda
atualizar() {
  [ "$(id -u)" = 0 ] || erro "Rode como root (sudo)"
  [ -f "$ENVF" ] || erro "O backend não está instalado nesta máquina: falta $ENVF"
  command -v psql >/dev/null || erro "Falta o psql. Instale: apt-get install -y postgresql-client"

  if [ -z "${SEM_PULL:-}" ]; then
    info "Baixando a versão mais recente"
    git -C "$REPO" pull --ff-only
  fi
  ok "Versão: $(git -C "$REPO" log -1 --format='%h %s')"

  info "Backend e tabelas"
  "$REPO/backend/start.sh"

  URL="$(valor DB_URL)"; URL="${URL#jdbc:}"
  PGPASSWORD="$(valor DB_PASSWORD)"; export PGPASSWORD
  banco() { psql "$URL" -U "$(valor DB_USER)" -v ON_ERROR_STOP=1 -qAt "$@"; }
  TABELA="$(banco -c "select to_regclass('public.medicoes_imoveis')")" || erro "Não consegui entrar no banco. Confira DB_URL, DB_USER e DB_PASSWORD em $ENVF"
  [ -n "$TABELA" ] || erro "As tabelas do mapa não foram criadas. Veja: journalctl -u cidade360 -n 50"

  if [ "$(valor DEMONSTRACAO)" != true ]; then
    ok "Banco atualizado"
  elif [ "$(banco -c 'select count(*) from medicoes_imoveis')" != 0 ]; then
    ok "Banco atualizado. O bairro de demonstração já estava carregado"
  else
    info "Carregando o bairro de demonstração"
    banco -f "$REPO/database/demo/30_mapa_iptu.sql" || erro "O bairro não foi carregado. O banco ficou como estava"
    ok "Banco atualizado: $(banco -c 'select count(*) from medicoes_imoveis') imóveis no mapa"
  fi
  echo
  echo "Agora, no servidor do site: deploy/atualizar-frontend.sh"
}
atualizar; exit
