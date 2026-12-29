#!/usr/bin/env bash
# Monta o pacote de instalação: sistema compilado + cópia do banco deste computador.
# Uso:  deploy/empacotar.sh [pasta de destino]
# O pacote tem dados do banco: não coloque no git. Senhas de banco e de e-mail não vão nele.
set -euo pipefail
umask 077
RAIZ="$(cd "$(dirname "$0")/.." && pwd)"
DESTINO="${1:-$HOME/backups/primecidade360}"
NOME="cidade360_$(date +%Y%m%d_%H%M%S)"
TMP="$(mktemp -d)"; trap 'rm -rf "$TMP"' EXIT
P="$TMP/$NOME"; mkdir -p "$P" "$DESTINO"

set -a; . "$RAIZ/backend/.env"; set +a
URL="${DB_URL#jdbc:postgresql://}"; SERVIDOR="${URL%%/*}"; BANCO="${URL#*/}"; BANCO="${BANCO%%\?*}"
PORTA="${SERVIDOR##*:}"; [ "$PORTA" = "$SERVIDOR" ] && PORTA=5432

echo "→ Compilando o backend"
(cd "$RAIZ/backend" && mvn -q -DskipTests -Dspring-boot.repackage.skip=false package)
cp "$RAIZ/backend/target/primecidade360-backend-1.0.0-SNAPSHOT.jar" "$P/cidade360.jar"
echo "→ Compilando o site"
(cd "$RAIZ/frontend" && npm run build >/dev/null)
cp -R "$RAIZ/frontend/dist" "$P/site"

echo "→ Copiando o banco $BANCO"
# As linhas retiradas só existem nas versões novas do PostgreSQL e impediriam restaurar em uma mais antiga
PGPASSWORD="$DB_PASSWORD" pg_dump -h "${SERVIDOR%%:*}" -p "$PORTA" -U "$DB_USER" --no-owner --no-acl --no-comments "$BANCO" \
  | sed -E '/^\\(un)?restrict /d; /^SET transaction_timeout/d' | gzip > "$P/banco.sql.gz"

cp "$RAIZ/deploy/instalar.sh" "$RAIZ/deploy/apache.conf" "$RAIZ/deploy/cidade360.service" "$P/"
echo "CIDADE_IBGE=$CIDADE_IBGE
DEMONSTRACAO=${DEMONSTRACAO:-false}" > "$P/cidade.env"
COPYFILE_DISABLE=1 tar -C "$TMP" -czf "$DESTINO/$NOME.tar.gz" "$NOME"
echo "✔ $DESTINO/$NOME.tar.gz ($(du -h "$DESTINO/$NOME.tar.gz" | cut -f1))"
