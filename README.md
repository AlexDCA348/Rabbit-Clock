# Lapin — réveil jour et nuit

Application web statique (PWA) pour iPad, inspirée d’un réveil éducatif Kid’Sleep. Aucun serveur : une première ouverture en ligne suffit pour que l’application, les images, le script et les styles restent disponibles hors ligne toute la nuit.

Les illustrations jour et nuit fournies sont dans `public/images/day.jpg` et `public/images/night.jpg`. Vous pouvez les remplacer en conservant exactement ces noms et ce dossier.

## Lancer en local

Prérequis : Node.js 22 ou plus récent.

```bash
npm install
npm run dev
```

Ouvrez l’adresse indiquée (en général `http://localhost:5173`).

## Construire les fichiers FTP

```bash
npm install
npm run build
```

Le dossier `dist/` contient l’application prête à envoyer. Les chemins sont relatifs : le contenu de `dist/` fonctionne à la racine d’un site, dans un sous-dossier, ou même ouvert comme dossier local selon le navigateur. Pour un iPad, servez les fichiers en HTTP ou HTTPS (Safari n’installe pas correctement une PWA depuis `file://`).

## Envoi par FTP

1. Lancez `npm run build`.
2. Envoyez **tout le contenu** de `dist/` (pas le dossier parent) vers le répertoire web voulu.
3. Vérifiez que `index.html`, `manifest.json`, `sw.js`, `images/day.jpg` et `images/night.jpg` sont bien présents.

## GitHub Pages

Le workflow `.github/workflows/deploy.yml` construit le projet et publie `dist/` sur GitHub Pages à chaque push sur `main`.

1. Poussez le dépôt sur GitHub.
2. Dans **Settings → Pages**, choisissez **GitHub Actions** comme source.
3. Après le premier déploiement, l’application est disponible à l’adresse Pages du dépôt. Les chemins relatifs permettent aussi un site de projet (`https://compte.github.io/nom-du-depot/`).

## Remplacer les deux images

Remplacez uniquement :

- `public/images/day.jpg` — lapin éveillé (jour)
- `public/images/night.jpg` — lapin endormi (nuit)

Puis relancez `npm run build` et renvoyez `dist/`. Gardez un cadrage où le lapin reste au centre. L’affichage utilise `object-fit: cover`, sauf la nuit en portrait : l’illustration entière reste alors visible pour ne pas couper le lapin endormi.

## Installer sur l’iPad

1. Ouvrez l’adresse de l’application dans **Safari**.
2. Touchez **Partager**.
3. Choisissez **Sur l’écran d’accueil**.
4. Ouvrez l’icône **Lapin** : l’affichage passe en plein écran.

Une bannière discrète rappelle ce geste tant que l’application n’est pas encore installée.

## Réglages parents

Aucun bouton n’est visible pendant l’usage normal. Maintenez le doigt **3 secondes** dans le **coin inférieur droit**. Un cercle de progression apparaît pendant l’appui. Un petit calcul parental ouvre ensuite les réglages : heure de réveil, heure du coucher, assombrissement de nuit, affichage de l’horloge, aperçu jour / nuit.

Les réglages sont enregistrés sur l’iPad (`localStorage`).

## Garder l’écran allumé la nuit

L’application demande le verrouillage d’éveil de l’écran (Wake Lock) et le reprend automatiquement. Si cette fonction n’est pas disponible, une vidéo silencieuse invisible prend le relais.

Dans les réglages, le statut indique **Écran maintenu allumé : actif** ou **inactif**.

Pour la nuit :

- Laissez l’iPad **branché sur secteur**.
- Activez **Accès guidé** : Réglages → Accessibilité → Accès guidé. Ouvrez l’application, cliquez trois fois sur le bouton principal ou latéral, puis démarrez Accès guidé. L’enfant ne peut plus quitter l’application.

Le Wake Lock et l’installation sur l’écran d’accueil dépendent de la version d’iPadOS et doivent être vérifiés sur l’appareil réel.
