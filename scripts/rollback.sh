#!/usr/bin/env bash
set -Eeuo pipefail

state_dir=".deploy"
previous_tag_file="${state_dir}/previous-image-tag"
target_tag="${1:-}"

if [[ -z "${target_tag}" ]]; then
  if [[ ! -f "${previous_tag_file}" ]]; then
    echo "Nenhuma tag anterior registrada. Informe uma tag: scripts/rollback.sh sha-<commit>"
    exit 1
  fi

  target_tag="$(cat "${previous_tag_file}")"
fi

export IMAGE_TAG="${target_tag}"

echo "Executando rollback para ${IMAGE_TAG}..."
docker compose pull frontend backend
docker compose up -d --no-build --remove-orphans
docker compose ps
