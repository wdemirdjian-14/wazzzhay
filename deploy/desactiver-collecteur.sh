#!/usr/bin/env bash
# Retire le collecteur et remet Nginx comme avant. Les sons déjà publiés
# sont conservés dans /var/www/wazzzhay-deploy/partage/sons (ils ne sont
# simplement plus servis). Lancer en root.
set -euo pipefail
APP=wazzzhay
SITE="/etc/nginx/sites-available/$APP"
SNIPPET="/etc/nginx/snippets/$APP-collecteur.conf"
[ "$(id -u)" = 0 ] || { echo "à lancer avec sudo." >&2; exit 1; }

systemctl disable --now "$APP-collecteur" 2>/dev/null || true
rm -f "/etc/systemd/system/$APP-collecteur.service"
systemctl daemon-reload

if grep -q "$SNIPPET" "$SITE"; then
  cp -a "$SITE" "$SITE.avant-retrait.$(date +%Y%m%d%H%M%S)"
  sed -i "\#include $SNIPPET;#d" "$SITE"
  nginx -t && systemctl reload nginx && echo "Nginx rechargé."
fi
rm -f "$SNIPPET"
echo "Collecteur retiré. Les sons restent dans /var/www/$APP-deploy/partage/sons."
echo "La clé reste dans /etc/$APP/collecteur.env (à supprimer si tu le souhaites)."
