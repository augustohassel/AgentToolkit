#!/usr/bin/env bash
# Aprovisionamiento idempotente del Dev Container de AgentToolkit
set -u

echo "=========================================="
echo " Invocando post-create.sh en Dev Container"
echo "=========================================="

# 1. Normalizar saltos de línea (CRLF -> LF) y permisos de ejecución en scripts Bash
echo "--> Normalizando saltos de linea y permisos en scripts (*.sh)..."
find . -type f -name "*.sh" -exec sed -i 's/\r$//' {} + -exec chmod +x {} + 2>/dev/null || true

# 2. Registrar el workspace como safe.directory en Git de forma idempotente
workspace_dir="${PWD}"
if command -v git >/dev/null 2>&1; then
    echo "--> Verificando git safe.directory para ${workspace_dir}..."
    if git config --global --get-all safe.directory 2>/dev/null | grep -Fxq "${workspace_dir}"; then
        echo "--> safe.directory ya registrado para ${workspace_dir}."
    elif git config --global --add safe.directory "${workspace_dir}"; then
        echo "--> safe.directory registrado para ${workspace_dir}."
    else
        echo "[WARN] No se pudo registrar git safe.directory para ${workspace_dir}."
    fi
fi

# 3. Instalar linters locales si no existen
if ! command -v shellcheck >/dev/null 2>&1; then
    echo "--> Instalando shellcheck para validacion de scripts Bash..."
    if ! (sudo apt-get update && sudo apt-get install -y --no-install-recommends shellcheck); then
        echo "[WARN] No se pudo instalar shellcheck automaticamente. Podra instalarse manualmente."
    fi
else
    echo "--> shellcheck ya se encuentra instalado."
fi

if ! command -v markdownlint >/dev/null 2>&1; then
    echo "--> Instalando markdownlint-cli para validacion de documentacion..."
    npm install -g markdownlint-cli || {
        echo "[WARN] No se pudo instalar markdownlint-cli globalmente via npm."
    }
else
    echo "--> markdownlint-cli ya se encuentra instalado."
fi

# 4. Ensamblar el bundle completo de Antigravity en el perfil local del contenedor
if command -v node >/dev/null 2>&1 && [ -f "scripts/build-antigravity-plugin.mjs" ]; then
    echo "--> Ensamblando bundle de Antigravity en ~/.gemini/config/plugins/skills-personales..."
    mkdir -p "${HOME}/.gemini/config/plugins"
    if ! node scripts/build-antigravity-plugin.mjs --out "${HOME}/.gemini/config/plugins/skills-personales"; then
        echo "[WARN] No se pudo ensamblar el bundle local de Antigravity durante post-create."
    fi
fi

# 5. Validacion informativa de variables de entorno para MCP
echo "--> Verificando variables de entorno para servidores MCP..."
if [ -z "${GITHUB_PERSONAL_ACCESS_TOKEN:-}" ]; then
    echo "[AVISO] GITHUB_PERSONAL_ACCESS_TOKEN no esta definido en el host ni propagado al contenedor."
    echo "        El servidor MCP de GitHub requerira esta variable para autenticarse con la API de GitHub."
else
    echo "--> GITHUB_PERSONAL_ACCESS_TOKEN detectado correctamente para MCP."
fi

echo "=========================================="
echo " Dev Container configurado exitosamente   "
echo "=========================================="
exit 0
