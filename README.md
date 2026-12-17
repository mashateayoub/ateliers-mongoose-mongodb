# Ateliers GeoAssist · Mongoose et MongoDB

Sept ateliers GeoAssist adaptés du BRSC1. Le dépôt fournit les modèles Mongoose, le jeu de données et un point de départ pour écrire et vérifier les requêtes dans Node.js.

## Démarrage local

1. Installez Node.js 22 ou plus récent et démarrez MongoDB 8.
2. Depuis la racine du dépôt, exécutez `npm ci`.
3. Copiez `.env.example` vers `.env`. Adaptez l’adresse MongoDB si le serveur utilise un autre port.
4. Indiquez le nom de la base de l’atelier dans `.env`, par exemple `geoassist_atelier_pl01` pour l’atelier 1.
5. Lancez `npm run seed`, puis `npm run essai`. La requête témoin doit afficher les codes `elec` et `froid`.

Le script d’initialisation crée **6 comptes de test, 3 secteurs, 6 sites et 10 interventions**. Il refuse une base déjà peuplée. Pour refaire un essai depuis l’état initial, choisissez un autre nom qui commence par `geoassist_atelier_`. Utilisez une base neuve pour les agrégations des ateliers 5 à 7.

## Fichiers fournis

- [src/modeles.mjs](src/modeles.mjs) contient les schémas et les index.
- [src/fixtures.mjs](src/fixtures.mjs) initialise les données et expose `ids`, `debut` et `fin`.
- [src/essai.mjs](src/essai.mjs) ouvre la connexion, exécute une lecture témoin et ferme la connexion. Placez votre code d’atelier dans le bloc `try`.

## Énoncés PDF

1. [Modéliser les documents et contrôler les entrées](enonces/atelier-geoassist-01.pdf)
2. [Créer, lire et modifier les sites d’un client](enonces/atelier-geoassist-02.pdf)
3. [Signaler, noter, démarrer et clôturer une intervention](enonces/atelier-geoassist-03.pdf)
4. [Arbitrer deux prises en charge concurrentes](enonces/atelier-geoassist-04.pdf)
5. [Passer de find à aggregate sur une période](enonces/atelier-geoassist-05.pdf)
6. [Calculer la charge de demandes par site](enonces/atelier-geoassist-06.pdf)
7. [Mesurer les délais et les totaux par secteur](enonces/atelier-geoassist-07.pdf)
