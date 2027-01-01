#!/usr/bin/env bash
# Carrega no mapa todas as construções da cidade, geradas por database/mapa/gerar_construcoes.py.
#
#   deploy/carregar-construcoes.sh ARQUIVO.tsv.gz
#
# No servidor usa /etc/cidade360.env; no computador de desenvolvimento, backend/.env. Atualize o backend antes.
# Troca só as construções da cidade instalada, em uma transação: se falhar, fica como estava.
set -euo pipefail
REPO="$(cd "$(dirname "$0")/.." && pwd)"
ENVF=/etc/cidade360.env; [ -f "$ENVF" ] || ENVF="$REPO/backend/.env"
ok()    { printf '✔ %s\n' "$*"; }
erro()  { printf '✘ %s\n' "$*" >&2; exit 1; }
valor() { sed -n "s/^$1=//p" "$ENVF" | tail -1 | sed "s/^'//; s/'$//"; }

ARQ="${1:-}"
[ -f "$ARQ" ] || erro "Informe o arquivo. Exemplo: $0 construcoes_3528502.tsv.gz"
[ -r "$ENVF" ] || erro "Não consegui ler $ENVF"
gunzip -t "$ARQ" 2>/dev/null || erro "O arquivo está incompleto ou não é .gz. Copie de novo"
IBGE="$(valor CIDADE_IBGE)"
[[ "$IBGE" =~ ^[0-9]{7}$ ]] || erro "CIDADE_IBGE inválido em $ENVF"
case "$(basename "$ARQ")" in *"$IBGE"*) ;; *) erro "O nome do arquivo não tem o código desta cidade ($IBGE)" ;; esac

URL="$(valor DB_URL)"; URL="${URL#jdbc:}"
PGPASSWORD="$(valor DB_PASSWORD)"; export PGPASSWORD
banco() { psql "$URL" -U "$(valor DB_USER)" -v ON_ERROR_STOP=1 -qAt "$@"; }
TABELA="$(banco -c "select to_regclass('public.construcoes_mapeadas')")" || erro "Não consegui entrar no banco"
[ -n "$TABELA" ] || erro "Atualize o backend antes: a tabela do mapa ainda não existe"

{
  echo "begin;"
  echo "create temp table entrada (latitude float8, longitude float8, area numeric, confianca numeric, contorno jsonb) on commit drop;"
  echo "copy entrada from stdin;"
  gunzip -c "$ARQ"
  echo "\\."
  echo "delete from construcoes_mapeadas where municipio_id = (select id from municipios where codigo_ibge = '$IBGE');"
  echo "insert into construcoes_mapeadas (municipio_id, latitude, longitude, area, confianca, contorno)
        select m.id, e.latitude, e.longitude, e.area, e.confianca, e.contorno from entrada e join municipios m on m.codigo_ibge = '$IBGE';"
  echo "commit;"
  echo "analyze construcoes_mapeadas;"
} | banco >/dev/null || erro "Nada foi carregado. O mapa ficou como estava"
ok "$(banco -c "select count(*) || ' construções no mapa' from construcoes_mapeadas c join municipios m on m.id = c.municipio_id where m.codigo_ibge = '$IBGE'")"
