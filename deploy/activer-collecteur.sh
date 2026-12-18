#!/usr/bin/env bash
# =====================================================================
# wazzzhay — activer l'envoi automatique des sons du Studio.
#
# À lancer UNE SEULE FOIS, en root, sur le VPS :
#     sudo bash /var/www/wazzzhay-deploy/current/deploy/activer-collecteur.sh
#
# Ce que le script ajoute, et rien d'autre :
#   · un dossier /var/www/wazzzhay-deploy/partage/sons  (hors releases/)
#   · un service systemd « wazzzhay-collecteur » sur 127.0.0.1:3103
#   · deux blocs « location » dans le SEUL fichier Nginx de wazzzhay
#
# Il ne touche ni au Nginx des autres sites, ni au pare-feu, ni à Node,
# ni à PostgreSQL. Relançable sans risque : il ne refait que ce qui manque.
# Pour tout défaire : deploy/desactiver-collecteur.sh
# =====================================================================
set -euo pipefail

APP=wazzzhay
DEFAUT=3103               # 3100 à 3102 sont pris par d'autres sites
PORT="${PORT:-$DEFAUT}"
UTIL="$APP"
SONS="/var/www/$APP-deploy/partage/sons"
ENVDIR="/etc/$APP"
ENVF="$ENVDIR/collecteur.env"
UNITE="/etc/systemd/system/$APP-collecteur.service"
SNIPPET="/etc/nginx/snippets/$APP-collecteur.conf"
SITE="/etc/nginx/sites-available/$APP"
SRC="/var/www/$APP-deploy/current/deploy"

ok()   { printf '  \033[32m✔\033[0m %s\n' "$*"; }
info() { printf '  · %s\n' "$*"; }
die()  { printf '\n\033[31mERREUR :\033[0m %s\n' "$*" >&2; exit 1; }

[ "$(id -u)" = 0 ] || die "à lancer avec sudo."
echo; echo "Activation du collecteur de sons wazzzhay"; echo

# --- 1. vérifications ------------------------------------------------
command -v node >/dev/null || die "Node introuvable."
info "Node $(node -v)"
id "$UTIL" >/dev/null 2>&1 || die "l'utilisateur « $UTIL » n'existe pas : lance d'abord l'installation de l'app."
[ -f "$SRC/wazzzhay-collecteur.service" ] || die "fichiers modèles introuvables dans $SRC (déploie d'abord une version qui contient deploy/)."
[ -s "/var/www/$APP-deploy/current/serveur/collecteur.mjs" ] || die "serveur/collecteur.mjs absent de la version en ligne : déploie d'abord la nouvelle version."
[ -f "$SITE" ] || die "$SITE introuvable."

# Le port doit être libre — sauf s'il est déjà à nous (script relancé).
if ss -ltnH "sport = :$PORT" | grep -q .; then
  if systemctl is-active --quiet "$APP-collecteur"; then
    info "port $PORT déjà utilisé par notre propre service"
  else
    die "le port $PORT est pris par une autre application. Relance avec : PORT=3104 bash $0"
  fi
else
  ok "port $PORT libre"
fi

# --- 2. dossier des sons ----------------------------------------------
install -d -o "$UTIL" -g "$UTIL" -m 755 "$SONS"
ok "dossier des sons : $SONS"

# --- 3. clé du Studio ---------------------------------------------------
install -d -m 755 "$ENVDIR"
if [ -s "$ENVF" ]; then
  CLE_EXISTANTE=oui
  info "clé déjà en place (inchangée)"
else
  CLE_EXISTANTE=non
  CLE="$(head -c 32 /dev/urandom | base64 | tr -d '/+=' | head -c 40)"
  umask 077
  printf 'PORT=%s\nDOSSIER=%s\nCLE_STUDIO=%s\n' "$PORT" "$SONS" "$CLE" > "$ENVF"
  chown "$UTIL:$UTIL" "$ENVF"; chmod 600 "$ENVF"
  ok "clé créée dans $ENVF"
fi
grep -q "^PORT=$PORT$" "$ENVF" || { sed -i "s/^PORT=.*/PORT=$PORT/" "$ENVF"; info "port mis à jour dans $ENVF"; }

# --- 4. service systemd --------------------------------------------------
install -m 644 "$SRC/wazzzhay-collecteur.service" "$UNITE"
systemctl daemon-reload
systemctl enable --quiet "$APP-collecteur"
systemctl restart "$APP-collecteur"
sleep 1
systemctl is-active --quiet "$APP-collecteur" \
  || { journalctl -u "$APP-collecteur" -n 20 --no-pager; die "le service n'a pas démarré (journal ci-dessus)."; }
ok "service $APP-collecteur démarré"
curl -fsS --max-time 5 "http://127.0.0.1:$PORT/api/sante" >/dev/null \
  || die "le service ne répond pas sur 127.0.0.1:$PORT."
ok "le service répond"

# --- 5. Nginx -------------------------------------------------------------
install -d -m 755 /etc/nginx/snippets
install -m 644 "$SRC/nginx-collecteur.conf" "$SNIPPET"
[ "$PORT" = "$DEFAUT" ] || sed -i "s#127.0.0.1:$DEFAUT#127.0.0.1:$PORT#" "$SNIPPET"
ok "extrait Nginx : $SNIPPET"

if grep -q "$SNIPPET" "$SITE"; then
  info "le site inclut déjà l'extrait"
else
  SAUVE="$SITE.avant-collecteur.$(date +%Y%m%d%H%M%S)"
  cp -a "$SITE" "$SAUVE"
  # On insère l'« include » juste après la ligne « root » : c'est le bloc
  # server qui sert réellement le site (Certbot laisse le bloc de
  # redirection HTTP sans « root »).
  awk -v inc="    include $SNIPPET;" '
    { print }
    !fait && $0 ~ /root[[:space:]]+\/var\/www\/wazzzhay-deploy\/current;/ { print inc; fait=1 }
    END { if (!fait) exit 3 }
  ' "$SAUVE" > "$SITE" || { cp -a "$SAUVE" "$SITE"; die "ligne « root /var/www/wazzzhay-deploy/current; » introuvable dans $SITE : ajoute l'include à la main."; }
  if nginx -t 2>/dev/null; then
    systemctl reload nginx
    ok "Nginx rechargé (sauvegarde : $SAUVE)"
  else
    cp -a "$SAUVE" "$SITE"
    nginx -t || true
    die "Nginx a refusé la configuration : fichier remis en l'état, rien n'a changé."
  fi
fi

# --- 6. contrôle de bout en bout -------------------------------------------
CODE="$(curl -s -o /dev/null -w '%{http_code}' --max-time 8 -k \
  --resolve "$APP.walautao.fr:443:127.0.0.1" "https://$APP.walautao.fr/sons/index.json" || true)"
[ "$CODE" = 200 ] && ok "https://$APP.walautao.fr/sons/index.json répond ($CODE)" \
                 || info "sons/index.json renvoie $CODE — à vérifier si ce n'est pas 200"
CODE="$(curl -s -o /dev/null -w '%{http_code}' --max-time 8 -k \
  --resolve "$APP.walautao.fr:443:127.0.0.1" "https://$APP.walautao.fr/api/sante" || true)"
[ "$CODE" = 200 ] && ok "https://$APP.walautao.fr/api/sante répond ($CODE)" \
                 || die "l'API ne répond pas à travers Nginx (code $CODE)."

echo
echo "─────────────────────────────────────────────────────────────"
if [ "$CLE_EXISTANTE" = non ]; then
  echo "  Clé du Studio — à recopier dans l'application"
  echo "  (Moi → Studio → « Clé d'envoi »), puis oublie-la :"
  echo
  echo "      $CLE"
  echo
  echo "  Elle n'autorise qu'une chose : déposer des sons sur ce site."
else
  echo "  La clé n'a pas changé. Pour la relire :"
  echo "      sudo grep CLE_STUDIO $ENVF"
  echo "  Pour en générer une nouvelle :"
  echo "      sudo rm $ENVF && sudo bash $0"
fi
echo "─────────────────────────────────────────────────────────────"
echo
