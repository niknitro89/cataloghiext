#!/bin/sh
set -eu
cd "$(dirname "$0")"
if [ ! -f .env ]; then
  sudo python3 setup.py --zima
fi
docker_config_dir="$(pwd)/.docker"
sudo mkdir -p -m 700 "$docker_config_dir"
sudo env DOCKER_CONFIG="$docker_config_dir" docker compose -f compose.yaml -f compose.zima.yaml up -d --build
printf '\nApri http://<IP_DEL_SERVER>:7010 e usa la password ADMIN_PASSWORD del file .env.\n'
printf 'Inserisci la chiave TMDB dal pannello Connessioni e salva.\n'
