#!/usr/bin/env bash
# Carrega no mapa todas as construções de uma cidade, geradas por database/mapa/gerar_construcoes.py.
#
#   deploy/carregar-construcoes.sh ARQUIVO.tsv.gz
#
# No servidor usa /etc/cidade360.env; no computador de desenvolvimento, backend/.env. Atualize o backend antes.
# A cidade vem do código IBGE no nome do arquivo. O ambiente de uma prefeitura só aceita a cidade dela;
# com DEMONSTRACAO=true, outras cidades entram na escolha de /mapadoiptu, que só tem contornos públicos.
# Troca só as construções dessa cidade, em uma transação: se falhar, fica como estava.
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
[[ "$(basename "$ARQ")" =~ ^construcoes_([0-9]{7})\.tsv\.gz$ ]] || erro "O nome do arquivo precisa ser construcoes_CODIGO.tsv.gz"
IBGE="${BASH_REMATCH[1]}"
[ "$IBGE" = "$(valor CIDADE_IBGE)" ] || [ "$(valor DEMONSTRACAO)" = true ] || erro "Este ambiente é de outra cidade ($(valor CIDADE_IBGE))"

URL="$(valor DB_URL)"; URL="${URL#jdbc:}"
PGPASSWORD="$(valor DB_PASSWORD)"; export PGPASSWORD
banco() { psql "$URL" -U "$(valor DB_USER)" -v ON_ERROR_STOP=1 -qAt "$@"; }
TABELA="$(banco -c "select to_regclass('public.construcoes_mapeadas')")" || erro "Não consegui entrar no banco"
[ -n "$TABELA" ] && [ "$(banco -c "select count(*) from information_schema.columns where table_name = 'construcoes_mapeadas' and column_name = 'apareceu_em'")" = 1 ] || erro "Atualize o backend antes: falta a versão nova da tabela do mapa"
[ "$(banco -c "select count(*) from municipios_ibge where cd_mun = '$IBGE'")" = 1 ] || erro "Nenhuma cidade tem o código $IBGE"

# O mapa abre no bairro Centro da lista de endereços; sem ela, no trecho com mais construções
CENTRO="null, null"
LISTA="$REPO/frontend/public/enderecos/$IBGE.json"
if [ -f "$LISTA" ] && [[ "$(grep -o '\["Centro",-\{0,1\}[0-9]*,-\{0,1\}[0-9]*' "$LISTA" | head -1)" =~ ,(-?[0-9]+),(-?[0-9]+)$ ]]; then
  CENTRO="${BASH_REMATCH[1]} / 100000.0, ${BASH_REMATCH[2]} / 100000.0"
fi

{
  echo "begin;"
  echo "insert into municipios (nome, estado, codigo_ibge, populacao, area_km2, latitude, longitude)
        select nm_mun, sigla_uf, cd_mun, populacao, area_km2, $CENTRO from municipios_ibge where cd_mun = '$IBGE' on conflict (codigo_ibge) do nothing;"
  echo "create temp table entrada (latitude float8, longitude float8, area numeric, confianca numeric, contorno jsonb, apareceu_em smallint) on commit drop;"
  echo "copy entrada from stdin;"
  # A sexta coluna, o ano das construções novas, só existe depois de marcar_novas.py
  gunzip -c "$ARQ" | awk 'BEGIN { FS = OFS = "\t" } NF == 5 { $6 = "\\N" } 1'
  echo "\\."
  echo "delete from construcoes_mapeadas where municipio_id = (select id from municipios where codigo_ibge = '$IBGE');"
  echo "insert into construcoes_mapeadas (municipio_id, latitude, longitude, area, confianca, contorno, apareceu_em)
        select m.id, e.latitude, e.longitude, e.area, e.confianca, e.contorno, e.apareceu_em from entrada e join municipios m on m.codigo_ibge = '$IBGE';"
  echo "commit;"
  echo "vacuum analyze construcoes_mapeadas;"
} | banco >/dev/null || erro "Nada foi carregado. O mapa ficou como estava"
ok "$(banco -c "select count(*) || ' construções no mapa' from construcoes_mapeadas c join municipios m on m.id = c.municipio_id where m.codigo_ibge = '$IBGE'")"
