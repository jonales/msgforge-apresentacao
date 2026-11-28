#!/usr/bin/env bash
# Atualiza a apresentação: tira os prints do Manager, atualiza os números e a data no README, faz commit e push.
#
# Uso:  bash scripts/atualizar.sh [caminho do msgforge-api]
#   MSGFORGE_URL   aplicação de onde saem os prints (padrão http://localhost:8080)
#   MSGFORGE_KEY   chave global; sem ela, é lida do contêiner local (MSGFORGE_CONTAINER, padrão msgforge-api-msgforge-1)
#   SEM_PUSH=1     faz o commit e não envia
set -euo pipefail
unset GIT_DIR GIT_WORK_TREE GIT_INDEX_FILE GIT_PREFIX || true

APRES="$(cd "$(dirname "$0")/.." && pwd)"
PROJETO="$(cd "${1:-$APRES/../msgforge-api}" && pwd)"
cd "$APRES"

if ! mkdir .lock 2>/dev/null; then
    echo "Já existe uma atualização em andamento (.lock). Saindo."
    exit 0
fi
trap 'rmdir "$APRES/.lock" 2>/dev/null || true' EXIT

# A chave nunca vai para arquivo nem para o log
if [ -z "${MSGFORGE_KEY:-}" ]; then
    MSGFORGE_KEY="$(docker inspect "${MSGFORGE_CONTAINER:-msgforge-api-msgforge-1}" \
        --format '{{range .Config.Env}}{{println .}}{{end}}' | sed -n 's/^AUTHENTICATION_API_KEY=//p')"
fi
[ -n "$MSGFORGE_KEY" ] || { echo "Sem chave: defina MSGFORGE_KEY."; exit 1; }
export MSGFORGE_KEY

HASH="$(git -C "$PROJETO" rev-parse HEAD)"
echo "== Projeto: $PROJETO (${HASH:0:7} $(git -C "$PROJETO" log -1 --format=%s))"

if [ ! -d node_modules/playwright ]; then
    npm install --no-fund --no-audit
    npx playwright install chromium
fi

git pull --rebase --quiet origin main 2>/dev/null || true

node scripts/capturar.mjs
node scripts/atualizar-readme.mjs "$PROJETO"

git add -A prints README.md
if git diff --cached --quiet; then
    echo "== Nada mudou. Fim."
    exit 0
fi
git commit --quiet -m "Atualiza a apresentação: commit ${HASH:0:7} da Msgforge"
[ -n "${SEM_PUSH:-}" ] || git push --quiet origin main
echo "== Apresentação atualizada ($(git rev-parse --short HEAD))."
