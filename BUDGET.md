# Mon budget · guide de vérification

## Lancement

Depuis le dossier portfolio, sous Windows avec Python 3, exécuter `python server.py --host 127.0.0.1 --port 8894`. Ouvrir [le portfolio local](http://127.0.0.1:8894/index.html#projets) puis « Essayer la démo », ou [la page méthode](http://127.0.0.1:8894/budget.html#methode). L’ouverture directe de budget.html suffit pour la démo. Pour conserver un budget, utiliser toujours le même navigateur et la même origine, port compris.

Le serveur et `python build.py` régénèrent les pages du portfolio. La compilation tente une lecture Supabase et utilise les projets locaux en cas d’échec. La fiche est dans projects.json. Les ressources sont relatives à la page. Aucun service supplémentaire à configurer.

## Première visite

L’accueil donne accès à trois façons de découvrir l’application.

- **Comprendre en 30 s** ouvre un film animé disponible en **français, anglais et néerlandais** (`FR | EN | NL`), avec voix off neurale, barre de sous-titres synchronisée activable, pistes WebVTT et transcription texte. Nathan reçoit 700 € et paie sa chambre. Les 380 € sur son compte lui laissent 210 € pour le quotidien, puis 202 € après un repas de 8 €. « Essayer avec Nathan » ouvre directement l’exercice étudiant. Avec la préférence système de réduction des animations, la lecture est manuelle.
- **Essayer avec un exemple guidé** propose cinq étapes sur le profil choisi (Étudiant, Solo ou Famille). On confirme le revenu fictif, on ajuste l’épargne, on distingue paiement et facture prévue, puis on teste un achat et on lit le bilan. L’exercice utilise le moteur de calcul de l’application et reste en mémoire. Le quitter ne modifie aucun budget personnel. « Explorer ce budget » reprend l’exercice en démo. Le bouton principal de la dernière étape ouvre la création ou la reprise du budget personnel sans y importer les montants d’exemple.
- **Guide complet** (`budget-video.js` + `assets/video/*`) est accessible depuis l’accueil, sous le film de Nathan, en tête de l’onglet Aide, dans l’aide rapide des formulaires (avec saut automatique au chapitre vidéo correspondant), dans « Voir la méthode », dans le menu mobile et en pied de page : voix off et sous-titres synchronisés en **FR / EN / NL**, bascule **16:9 Bureau / 9:16 Mobile**, 9 chapitres formulés par question (avec raccourci vers la création à 3 min 17), options de lecture repliées et téléchargement direct en **MP4, WebM, MP3 et WebVTT**. Les médias sont chargés à la demande (`preload="none"`) pour préserver l’isolation stricte au démarrage (`connect-src 'none'`).
- **Démarrage du budget personnel** : la modale « Créer mon budget » propose un profil de catégories de départ (*Polyvalent*, *Étudiant*, *Solo* ou *Famille*, sans aucun montant fictif). Sur un budget neuf, une checklist **« Vos 3 premières minutes »** suit l’ajout du premier revenu, la répartition et la première dépense, puis disparaît automatiquement une fois complétée (ou manuellement via « Masquer »).

La carte interactive reste utilisable directement. Les boutons + et − déplacent 10 € entre épargne et dépenses courantes, sans modifier la trésorerie. « Explorer ce budget » conserve le choix et l’achat d’essai. Les montants des profils sont des exemples fictifs.

## Règles de contrôle

- Les lignes 28 à 47 du classeur distinguent les revenus servant de base aux pourcentages et les réserves libérées. Le plan reprend les revenus prévus et les revenus reçus sans prévision. Pour un revenu déjà prévu, sélectionner sa prévision à l’encaissement. Un revenu identifié dans le solde de départ alimente la répartition sans créer de flux de trésorerie.
- La balance du budget est calculée comme aux lignes 240 à 242. Les ressources comprennent les réserves libérées. On en retranche les quatre enveloppes si elles sont activées, ou les engagements si aucune part n’a été définie.
- Les contrôles par poste déduisent les paiements nets et les reliquats ouverts, y compris les impayés. Une prévision partiellement payée n’est comptée qu’une fois. L’application suit les liens entre les lignes au centime près et tient compte des clôtures anticipées. Elle ne reproduit pas les arrondis à l’euro entier du tableur.
- Un objectif d’épargne relève du premier poste, une provision du troisième. Un versement réservé ne change pas le solde total. Un retrait libère des ressources sans augmenter les revenus. Les provisions initiales ne sont pas de nouveaux versements.
- Les nouvelles règles s’appliquent aux données existantes à la lecture. Si une ancienne recette et sa prévision ont été enregistrées séparément sans lien, les rapprocher dans Opérations pour éviter de les compter deux fois. Aucun rapprochement automatique sur le seul montant.

## Parcours de contrôle

1. En mode Étudiant, vérifier que le repas à 8 € ramène le budget courant de 210 € à 202 € et la prévision de trésorerie de 350 € à 342 €. Annuler, sélectionner Famille puis « Explorer ce budget ». Vérifier au 15 mars 2027 les 2 600 € de solde, 1 900 € libres, 0 € à répartir et 2 300 € prévus. Ajouter 42,50 € de courses, puis recommencer.
2. Marquer 120 € du crédit comme payés. Le solde passe à 2 480 € et les 180 € restants maintiennent la projection à 2 300 €.
3. Dans Projets, payer 80 € sur la réserve après réinitialisation. Contrôler 620 € sur le livret et 1 900 € libres.
4. Dans Mon budget, saisir un compte et un revenu prévu, puis confirmer l’encaissement. Exporter le JSON dans Réglages avant de changer de navigateur. Le CSV contient les réalisations. Conserver ces deux fichiers en privé.
5. Pour un test novice, proposer la création d’un budget, un premier achat et une sauvegarde JSON sur téléphone avec l’aide intégrée seule. Relever les erreurs et refaire l’essai après correction.

## Résultats locaux

- Les films `assets/video/intro-etudiant.mp4` (FR), `intro-etudiant-en.mp4` (EN) et `intro-etudiant-nl.mp4` (NL) contiennent chacun leur narration AAC, leurs sous-titres WebVTT (`intro-etudiant-{fr,en,nl}.vtt`) et leur miniature JPG. Pour régénérer les images et affiches, exécuter `node budget-intro.cjs [fr|en|nl|all]` depuis le dépôt avec Edge et Python équipé de `imageio_ffmpeg`, ou indiquer les exécutables via `EDGE_PATH` et `FFMPEG_PATH`. Le rendu conserve les pistes sonores et utilise les polices locales du portfolio.
- `node budget-browser.cjs` couvre les trois bilans guidés, le retour arrière, la validation des montants, la reprise de la démo, les réglages vidéo et le retour au budget personnel.
- Avec le serveur du portfolio actif, `node budget-browser.cjs --server=8080` vérifie aussi que la page et ses scripts correspondent aux fichiers locaux et que les médias sont bien servis. Adapter le numéro au port actif. Si un nouveau fichier renvoie 404 après une modification de la liste des fichiers autorisés, relancer le serveur sur le même port.

- `python build.py` compile sept fiches (source locale si Supabase est inaccessible) et met à jour `sitemap.xml` (incluant `budget.html`).
- `node budget-test.cjs` vérifie T01–T05, T07–T08, la séparation des réserves initiales dans le comparatif mensuel, les types de comptes, les séparateurs de milliers, la validation de sauvegardes en mémoire et l’export CSV signé protégé contre l’injection de formules. Indexation et filtrage de 10 000 opérations en ~10–25 ms hors rendu.
- `node budget-browser.cjs --captures` teste l’entrée guidée, les trois exemples, un démarrage sans salaire puis le versement d’une bourse et les dix vues à 320, 390, 768 et 1 440 px (zéro débordement horizontal), la bascule sombre/clair *Nocturne Glacial* (`bm_theme`), le menu mobile, l’absence de faux dépassement en démo, l’aide sans accents avec synonymes, la répartition, l’achat, le paiement partiel, la création/édition/simulation de projet, la reprise IndexedDB et l’isolation locale des ressources.
- `budget-1440.png` est copiée dans `uploads/budget-hero.png` ; les captures temporaires `budget-*.png` sont ignorées par `.gitignore` et `.vercelignore`.

## Limites avant diffusion

- T06 reste partiel pour les essais manuels inter-appareils (sélecteur de fichiers réel et quota disque saturé). La détection de conflits multi-onglets est couverte par versionnement IndexedDB + `BroadcastChannel`, à valider manuellement sur deux onglets ouverts simultanément.
- T09 (test utilisateur novice sur téléphone réel), le parcours intégral au lecteur d’écran et une vérification WCAG complète sur matériel réel restent à réaliser.
- Les périodes récurrentes déjà rapprochées peuvent nécessiter de délier ou supprimer les paiements avant modification. Les taux de répartition sont saisis à deux décimales. Le filtrage est indexé en mémoire ; la sauvegarde réécrit le budget entier.
- Les données personnelles restent en clair dans IndexedDB sur la même origine que le site. Le masquage est visuel. Éviter les postes partagés et sauvegarder régulièrement. La démo est temporaire. Aucun transfert bancaire réel.
- Ne pas diffuser le classeur ni le cahier des charges. Avant publication, convenir du nom, des crédits et des droits de réutilisation avec Christian Saboukoulou. Les modules P1 et P2 restent hors de cette version.

## Retour arrière

Sauvegarder le budget en JSON depuis la même origine. Retirer la fiche b625b239-952f-46a9-9680-2d13de70d40c de projects.json, retirer uniquement les ajouts liés à budget.html dans server.py et script.js, puis exécuter `python build.py`. Retirer ensuite les ressources budget*.js, budget.html, budget.css, les tests, les captures et la vignette ajoutés pour cette fonctionnalité. Conserver les exclusions des documents privés. Les données locales ne sont pas effacées automatiquement.
