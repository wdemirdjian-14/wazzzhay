# Wazzzhay — apprendre l'arménien 🇦🇲

Application web (PWA) pour apprendre l'**arménien d'Arménie** (dit aussi arménien *oriental*) quand on est francophone :
celui des familles arméniennes de France — on dit *parev*, *shnorhagal em*, *inchbès es*.

**En ligne :** https://wazzzhay.walautao.fr

- **Mobile d'abord**, installable sur l'écran d'accueil (iPhone et Android), fonctionne hors ligne.
- **Tout en phonétique française** : `ë` = e de « petit », `k' t' p'` = consonnes soufflées,
  `gh` = r du fond de la gorge, `kh` = j espagnol, `ou` = ou de « loup ».
- **Une leçon par jour** de 3 minutes, plus les **révisions espacées** : chaque expression
  revient juste avant que tu l'oublies (1 jour, 3, 7, 16, 35, 70).
- **Rappels quotidiens** : notification dans l'app, et un évènement d'agenda répété
  (le rappel qui marche même app fermée).
- **Historique complet** : série de jours, points, taux de réussite, grille des 14 dernières semaines.
- **Aucun compte, aucun serveur** : ton prénom et ta progression restent dans ton téléphone.

## Ce qu'on apprend

12 unités, 36 leçons, 255 expressions, les 38 lettres de l'alphabet et 4 dialogues complets.

| # | Unité | # | Unité |
|---|---|---|---|
| 1 | Bonjour — saluer, remercier | 7 | Poser des questions |
| 2 | Se présenter | 8 | Jours et heures |
| 3 | L'alphabet (Այբուբեն) | 9 | En ville, demander son chemin |
| 4 | Les chiffres | 10 | Dire ce qu'on ressent |
| 5 | La famille | 11 | Les verbes utiles |
| 6 | À table | 12 | Tenir une conversation (dialogues) |

## Les exercices

| Type | Ce qu'on fait |
|---|---|
| Reconnaître | une phrase arménienne → choisir la traduction |
| Produire | une phrase française → choisir ou **écrire** l'arménien |
| Écouter | la phrase est lue → écrire en français ce qu'elle veut dire |
| Remettre en ordre | reconstruire la phrase mot à mot |
| Dialogue | la conversation se déroule, tu choisis quoi répondre |
| Chrono | un maximum de bonnes réponses en 60 secondes |
| Paires | relier l'arménien au français le plus vite possible |

Le type d'exercice **dépend de ta maîtrise** : on reconnaît d'abord, on produit ensuite.
C'est ce qui fait monter en compétence au lieu de tourner en rond.

### La voix — pourquoi elle est turque

**Ni Apple ni Google ne fournissent de voix arménienne.** Sur un Mac on trouve 180 voix et
pas une seule en `hy`. Lire l'arménien avec une voix française donne un résultat inutilisable :
le français ne prononce jamais le `h`, or il est partout en arménien (*հայ*, *հաց*, *շնորհակալ*).

L'app transcrit donc l'écriture arménienne en **orthographe turque** et la fait lire par une
voix turque. Ce n'est pas un bricolage : l'arménien s'est parlé des siècles durant
dans le même espace que le turc, et l'orthographe turque est phonétique et couvre presque tous
ses sons.

| arménien | turc | son |
|---|---|---|
| ը | `ı` | le e muet, exactement |
| շ | `ş` | ch |
| ջ · չ | `ç` | tch |
| ճ | `c` | dj |
| հ · խ | `h` | h soufflé |
| ու | `u` | ou |

`Շնորհակալ եմ` → `şnorhagal yem` · `Ջուր կ'ուզեմ` → `çur guzem` · `Ո՞ւր է կայարանը` → `ur e gayaranı`

L'accent tonique tombe sur la dernière syllabe dans les deux langues, ce qui aide encore.
La transcription est dans `toTurkish()`, `js/audio.js`. Réglages → *Quelle voix* permet de
comparer et de choisir ; si l'appareil a une vraie voix arménienne, elle est préférée d'office.

Ce qui n'existe pas, et pourquoi : il n'y a **aucune base libre d'enregistrements de mots en
arménien pour débutants**. Forvo interdit la mise en cache depuis 2019, les voix neuronales libres
(Piper `hy_AM`) sont en arménien **oriental** — elles diraient *barev* au lieu de *parev*.

## Développement

Aucune dépendance, aucune compilation : ce sont des fichiers statiques et des modules ES.

```bash
python3 -m http.server 8787 --bind 127.0.0.1   # puis http://127.0.0.1:8787
node test/verifier.mjs                          # contrôle du contenu et du moteur
```

```
index.html              page unique
css/app.css             toute la mise en forme (thème clair et sombre)
js/app.js               routeur, écrans, lecteur d'exercices, jeux
js/engine.js            fabrication des exercices, correction des réponses
js/store.js             profil, progression, répétition espacée, historique
js/audio.js             lecture à voix haute
js/notify.js            rappels quotidiens (notification + agenda .ics)
data/content.js         TOUT le contenu arménien — un seul fichier à corriger
sw.js                   hors ligne et mises à jour
test/verifier.mjs       vérifications lancées aussi par la CI
```

### Corriger ou enrichir le contenu

Tout est dans **`data/content.js`**. Un item ressemble à ceci :

```js
{ id: "parev", hy: "Բարեւ", ph: "parev", fr: "Bonjour",
  alt: ["salut"],          // autres réponses acceptées
  lit: "bonne lumière",    // traduction littérale (facultatif)
  tip: "En Arménie…" }     // petite astuce affichée après la réponse (facultatif)
```

`node test/verifier.mjs` refuse un identifiant en double, un champ manquant, une bonne réponse
que le correcteur rejetterait, un dialogue mal formé. La même vérification tourne avant chaque
mise en ligne : une leçon cassée ne part jamais en production.

> Le contenu a été rédigé avec soin (orthographe réformée, prononciation orientale) mais
> **n'a pas été relu par un locuteur natif**. Une correction = une ligne dans `data/content.js`.

### Le Studio : enregistrer de vraies voix

La voix turque est un pis-aller honnête, pas une fin. Dès qu'un locuteur prononce un mot,
**cet enregistrement *est* la bonne prononciation** : il n'y a rien à analyser, il faut le
garder, le jouer et le faire entrer dans le dépôt.

Le Studio sert à ça. Il s'active dans **Moi → Studio de prononciation → Mode studio**
(éteint par défaut : le site public ne le montre pas), puis s'ouvre sur `#/studio`.

| | |
|---|---|
| 🎙 | enregistre (appui pour démarrer, appui pour arrêter, 8 s maximum), puis se rejoue aussitôt |
| ▶ | écoute l'enregistrement s'il existe, sinon la synthèse |
| ✎ | corrige la phonétique, le français, et laisse une note à l'intention de Claude |
| 🗑 | supprime l'enregistrement, ici et sur le site |

Les corrections de texte sont gardées dans le profil et appliquées par-dessus
`data/content.js` au démarrage — l'original n'est jamais perdu, et « Remettre d'origine »
le rend tel quel.

### Où vit un son, et comment il devient la voix du site

Un son enregistré traverse trois endroits, du plus proche au plus partagé :

| Où | Quoi | Pour qui |
|---|---|---|
| **IndexedDB** (`js/db.js`) | la prise telle qu'elle sort du micro | cet appareil, tout de suite |
| **`/sons/`** sur le serveur | déposé par le collecteur, listé dans `sons/index.json` | tout le monde, en quelques secondes |
| **`audio/`** dans le dépôt | intégré à une version du site | tout le monde, même site injoignable |

`js/audio.js` les consulte dans cet ordre et s'arrête au premier trouvé ; la synthèse turque
n'est que le dernier recours. La copie locale passe avant le site pour qu'on s'entende même
quand l'envoi a échoué.

**L'envoi est automatique.** Dès qu'un son est enregistré, il part vers `/api/son`. S'il
n'arrive pas — hors ligne, clé absente, service arrêté — il reste en attente et le bandeau
du Studio le dit, avec un bouton pour tout renvoyer. Rien n'est perdu en route.

La **clé d'envoi** se saisit une fois dans le Studio ; elle reste dans le téléphone et
n'autorise qu'une chose : déposer ou retirer un son sur ce site. Elle est créée par
`deploy/activer-collecteur.sh`, qui l'affiche une seule fois.

Pour faire entrer dans le dépôt ce que le site héberge déjà :

```bash
node tools/importer-audio.mjs --du-site
```

**Exporter pour Claude** reste utile : c'est le seul fichier qui emporte aussi les
corrections de texte, et il dépanne quand le collecteur n'est pas installé.

```bash
node tools/importer-audio.mjs ~/Downloads/wazzzhay-studio-2026-12-07.json
```

Le script écrit `audio/<id>.<ext>`, régénère `data/audio.json` (la table que l'app consulte
au démarrage) et **affiche** les corrections de texte sans les appliquer : une correction de
langue se relit avant d'être portée dans `data/content.js`. Relancer le script avec un
nouvel export complète l'existant. Ensuite : commit, puis déploiement par tag.

> Les `id` des expressions ne changent jamais, même quand le texte change : la progression
> de l'apprenant et les enregistrements y sont rattachés.

## Le collecteur de sons

C'est la seule pièce de wazzzhay qui tourne sur le serveur, et la seule qui écrit :
`serveur/collecteur.mjs`, 200 lignes, sans aucune dépendance, sur `127.0.0.1:3103`
(3100 à 3102 sont pris par d'autres sites de la machine).

```
POST   /api/son       {id, type, data(base64), duree, par}   dépose un son
DELETE /api/son/<id>                                         le retire
GET    /api/etat                                             l'inventaire
GET    /api/sante                                            sans clé, pour le contrôle
```

Il écrit dans `/var/www/wazzzhay-deploy/partage/sons/`, **en dehors de `releases/`** : une
mise en ligne bascule un lien symbolique et ne doit pas emporter les sons avec elle. Nginx
sert ce dossier sous `/sons/`.

Ce qu'il refuse, parce que le serveur héberge seize autres sites : une clé absente ou fausse
(comparaison à durée constante), un identifiant qui n'a pas la forme attendue, un type qui
n'est pas audio, un corps de plus de 600 ko, plus de 600 fichiers ou 80 Mo au total, et plus
d'une soixantaine de requêtes par minute. `test/sons.mjs` lance le service pour de vrai dans
un dossier temporaire et vérifie chacun de ces refus.

**Installation, une seule fois, en root :**

```bash
sudo bash /var/www/wazzzhay-deploy/current/deploy/activer-collecteur.sh
```

Le script crée le dossier, le service systemd et la clé, ajoute un `include` dans le seul
fichier Nginx de wazzzhay (avec sauvegarde datée et retour en arrière si `nginx -t` refuse),
puis affiche la clé à recopier dans le Studio. `deploy/desactiver-collecteur.sh` défait tout
et conserve les sons. Si `serveur/collecteur.mjs` change, il faut un
`sudo systemctl restart wazzzhay-collecteur` après la mise en ligne.

## Mise en ligne

Hébergé sur le VPS IONOS partagé (Nginx sert directement les fichiers du site : le seul
processus est le collecteur ci-dessus, et il n'y a aucune base de données).

**Installation, une seule fois, en root sur le serveur :**

```bash
curl -fsSL https://raw.githubusercontent.com/wdemirdjian-14/wazzzhay/main/deploy/installer-serveur.sh -o /tmp/installer-wazzzhay.sh
sudo bash /tmp/installer-wazzzhay.sh
sudo bash /var/www/wazzzhay/deploy/activer-deploiement-auto.sh
```

> `raw.githubusercontent.com` garde les fichiers en cache **5 minutes**. Si tu viens de
> corriger le script et que tu le relances aussitôt, tu récupères l'ancienne version.
> Dans ce cas, remplace `main` par le SHA du commit dans l'URL : il n'est jamais mis en cache.

L'installateur est **relançable** : il reprend où il s'est arrêté sans rien casser.

Le second script affiche quatre valeurs à coller dans **Settings → Secrets and variables → Actions**
du dépôt : `VPS_HOST`, `VPS_PORT`, `VPS_KNOWN_HOSTS`, `VPS_SSH_KEY`.

**Ensuite, chaque nouvelle version :** onglet *Actions* → « Déploiement production » → *Run workflow*
→ `release`. Ou `git tag v1.1.0 && git push origin v1.1.0`.

Chaque version est extraite dans son propre dossier, puis un lien symbolique bascule d'un coup.
Si le site ne répond plus après la bascule, la version précédente revient **automatiquement**.
Retour arrière manuel : *Run workflow* → `rollback`.

La clé SSH utilisée par GitHub Actions est **restreinte** : elle ne peut lancer que
`wazzzhay-deployer`, rien d'autre — pas de shell, pas de transfert de port.

---

Contenu et code écrits par **Claude** (Anthropic) pour apprendre l'arménien. <span lang="hy">Շնորհակալ եմ</span> 🇦🇲
