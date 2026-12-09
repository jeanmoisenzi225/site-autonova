# Consignes du dépôt

- Échanges avec le propriétaire du produit en français.

## Git (décision du propriétaire du 2026-10-31)

- Branches de travail nommées **`njmdev/<sujet>`** (jamais `claude/…`).
- Messages de commit sans mention « Co-Authored-By: Claude » ni lien de session : seul le message lui-même.
- Le nom de ce fichier (`CLAUDE.md`) est conservé : c'est lui qui porte les consignes lues à chaque session.

## Interface, design et affichage (règles communes NJMDev, décisions du propriétaire des 2026-12-07 et 2026-12-09)

- **Bandeaux sans fond jaune, crème ou orangé pâle** : pas de bandeau, d'encadré d'avertissement ni de note sur fond beige, crème, ambré ou jaune pâle avec texte brun (type `#FFF6E5` / `#7A5410`) : ils font « généré par IA ». Utiliser un fond neutre (gris bleuté clair, ex. `#EEF1F6` avec texte `#1C2B44`) ou le bleu nuit de la marque avec texte clair ; l'état ou l'urgence se signalent par un point de couleur et un texte.
- Pour toute création ou retouche d'interface, dans cet ordre :
  1. **Concevoir** (nouvel écran, refonte) : skill `frontend-design:frontend-design`. Les règles d'interface ci-dessus et l'identité du projet l'emportent sur ses choix esthétiques.
  2. **Mesurer l'affichage** avant toute mise en ligne qui touche l'interface : captures et mesures automatisées (Playwright) sur **sept formats** : téléphone 320 × 640 et 390 × 844, téléphone en paysage 844 × 390, tablette 768 × 1024 et 1024 × 768, portable 1280 × 800, grand écran 1920 × 1080. À contrôler sur chaque page : aucun débordement horizontal, aucun texte coupé, zones tactiles d'au moins 44 px (appareils tactiles), tableaux transformés en cartes sur téléphone.
  3. **Accessibilité** : skill `design:accessibility-review` (contrastes, clavier, zones tactiles).
  4. **Revue finale**, facultative avant une mise en ligne importante : skill `design:design-critique`.
