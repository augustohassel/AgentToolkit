#!/usr/bin/env bash
# Borra, en local y en origin, las ramas de trabajo ya integradas en origin/dev.
# Uso: limpiar-ramas.sh ['<formato de rama con <n>>'] [--aplicar]
# Por defecto el formato es 'issue/<n>'. Sin --aplicar solo lista lo que haría.
set -euo pipefail

formato="issue/<n>"
aplicar=false

for arg in "$@"; do
  if [[ "$arg" == "--aplicar" ]]; then
    aplicar=true
  elif [[ -n "$arg" ]]; then
    formato="$arg"
  fi
done

if [[ "$formato" != *"<n>"* ]]; then
  echo "Falta el formato de rama con <n> (ej. 'issue/<n>')." >&2
  exit 1
fi

patron="^$(printf '%s' "$formato" | sed -e 's#[][\.*^$+?(){}|]#\\&#g' -e 's#<n>#([0-9]+)#')\$"

git fetch --prune origin

if ! git show-ref --verify --quiet refs/remotes/origin/dev; then
  echo "No existe origin/dev." >&2
  exit 1
fi

actual="$(git branch --show-current)"
sucio=false
[[ -n "$(git status --porcelain)" ]] && sucio=true

declare -A en_local=() en_origin=()
while read -r r; do
  [[ -z "$r" ]] && continue
  en_local["$r"]=1
done < <(git for-each-ref --format='%(refname:lstrip=2)' refs/heads)

while read -r r; do
  [[ -z "$r" || "$r" == "HEAD" ]] && continue
  en_origin["$r"]=1
done < <(git for-each-ref --format='%(refname:lstrip=3)' refs/remotes/origin)

primer_padre="$(git rev-list --first-parent origin/dev)"

# Devuelve 0 si la rama entró a origin/dev por merge, o por squash con (#<n>) posterior o igual a su último commit.
integrada() {
  local rama="$1" ref punta fecha_rama fecha_dev
  for ref in "refs/heads/$rama" "refs/remotes/origin/$rama"; do
    git show-ref --verify --quiet "$ref" || continue
    punta="$(git rev-parse "$ref")"
    # Una rama recién creada también es ancestro de dev, pero su punta está en la línea principal.
    if git merge-base --is-ancestor "$punta" origin/dev && ! grep -qx "$punta" <<< "$primer_padre"; then
      return 0
    fi
  done
  [[ "$rama" =~ $patron ]] || return 1
  fecha_dev="$(git log origin/dev -1 --format=%ct --fixed-strings --grep="(#${BASH_REMATCH[1]})")"
  [[ -n "$fecha_dev" ]] || return 1
  for ref in "refs/heads/$rama" "refs/remotes/origin/$rama"; do
    git show-ref --verify --quiet "$ref" || continue
    fecha_rama="$(git log -1 --format=%ct "$ref")"
    # Commits posteriores al squash son trabajo nuevo: la rama no está cerrada.
    (( fecha_rama <= fecha_dev )) || return 1
  done
  return 0
}

borrar=()
printf '%-35s %-6s %-6s %s\n' "RAMA" "LOCAL" "ORIGIN" "ESTADO"
for rama in $(printf '%s\n' "${!en_local[@]}" "${!en_origin[@]}" | sort -u); do
  [[ "$rama" == "master" || "$rama" == "main" || "$rama" == "dev" ]] && continue
  l="${en_local[$rama]:+sí}"; o="${en_origin[$rama]:+sí}"
  if ! integrada "$rama"; then
    estado="no integrada en dev: se conserva"
  elif [[ -n "$l" && -n "$o" && -n "$(git rev-list "origin/$rama..$rama")" ]]; then
    estado="tiene commits locales sin pushear: se conserva"
  elif [[ -n "$l" && -z "$o" ]] && ! git merge-base --is-ancestor "refs/heads/$rama" origin/dev; then
    estado="tiene commits locales sin pushear (no está en origin): se conserva"
  elif [[ "$rama" == "$actual" && "$sucio" == true ]]; then
    estado="rama actual con cambios sin commitear: se conserva"
  else
    estado="integrada: se borra"
    borrar+=("$rama")
  fi
  printf '%-35s %-6s %-6s %s\n' "$rama" "${l:-no}" "${o:-no}" "$estado"
done

if [[ ${#borrar[@]} -eq 0 ]]; then
  echo "No hay ramas obsoletas para borrar."
  exit 0
fi

if [[ "$aplicar" != true ]]; then
  echo "Dry-run completado (nada borrado). Para aplicar: limpiar-ramas.sh '$formato' --aplicar"
  exit 0
fi

for rama in "${borrar[@]}"; do
  if [[ "$rama" == "$actual" ]]; then
    git checkout dev
    break
  fi
done
if [[ "$(git branch --show-current)" == "dev" ]]; then
  git merge --ff-only origin/dev
fi

for rama in "${borrar[@]}"; do
  [[ -n "${en_local[$rama]:-}" ]] && git branch -D "$rama"
  [[ -n "${en_origin[$rama]:-}" ]] && git push origin --delete "$rama"
done
echo "Listo: ${#borrar[@]} rama(s) borrada(s). Rama actual: $(git branch --show-current)."
