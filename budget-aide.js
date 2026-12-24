'use strict';
const HELP_ARTICLES=[
  {
    section:'Premiers pas',
    title:'Comment commencer ?',
    body:'1. Choisissez un exemple. Les boutons + et − déplacent 10 € entre épargne et dépenses courantes. Ajoutez un achat pour voir ce qu’il reste pour le quotidien.\n2. Dans « Créer mon budget », renseignez votre solde. Identifiez la part de ce solde qui vient de vos revenus du mois. Ce montant est réparti sans augmenter le solde.\n3. Indiquez vos autres revenus avec « Revenu attendu » ou « Revenu reçu ». Pour encaisser un revenu déjà prévu, ouvrez la prévision puis choisissez « Encaisser ».\n4. Ouvrez « Répartir mes revenus ». Attribuez vos revenus aux quatre postes en euros ou en pourcentages. Visez un reste à répartir nul. Vous pouvez laisser un poste à zéro et conserver une répartition incomplète.\n5. Ouvrez chaque poste pour prévoir un paiement ou un versement. Confirmez-le ensuite une seule fois. Le budget courant tient compte des achats et des factures encore à payer. La prévision de fin de mois indique le solde estimé des comptes.',
    target:'decouvrir',
    keywords:'demarrer etudiant bourse aide salaire grand dispatching premier compte solde initial loyer demo tutoriel guide'
  },
  {
    section:'Premiers pas',
    title:'Pourquoi reste-t-il zéro alors que j’ai encore de l’argent ?',
    body:'Vous prévoyez 2 500 € de revenus. Vous destinez 500 € à l’épargne, 300 € aux crédits, 200 € aux provisions et 1 500 € aux dépenses courantes. Chaque euro a un rôle. Le reste à répartir est donc de 0 €. Votre solde bancaire ne change qu’au moment des opérations réalisées.',
    target:'budget',
    keywords:'reste a repartir zero enveloppe dispatching salaire revenus plan epargne'
  },
  {
    section:'Premiers pas',
    title:'Comment corriger une erreur ?',
    body:'Dans « Opérations », choisissez le mois et le compte. Ouvrez la ligne puis « Modifier ». Pour un doublon, choisissez « Supprimer » et vérifiez le récapitulatif. Pour un virement, la correction s’applique aux deux comptes. Pour une dépense remboursée, ouvrez la dépense d’origine puis « Ajouter un remboursement ».',
    target:'operations',
    keywords:'erreur modifier supprimer doublon annuler transfert virement remboursement'
  },
  {
    section:'Premiers pas',
    title:'Comment préparer le mois suivant ?',
    body:'Changez le mois en haut de l’écran. Vérifiez les échéances reconduites, puis sélectionnez les autres prévisions à copier. Vos soldes et vos réserves sont déjà reportés. Vérifiez les impayés avant de les reporter.',
    target:'budget',
    keywords:'mois suivant report reconduire copier recurrences impayes facture reliquat'
  },
  {
    section:'Questions pratiques',
    title:'Comment économiser pour une facture annuelle ?',
    body:'Dans « Projets », choisissez « Nouvelle provision ». Pour préparer une facture de 600 € en six versements, réservez 100 € par mois en partant de zéro. Choisissez « Réserver sur ce compte » si l’argent y est déjà ou « Virer et réserver » pour le déplacer. Au règlement, ouvrez la provision puis « Payer avec la réserve ».',
    target:'projets',
    keywords:'epargne epargner economiser facture annuelle provision reserve mettre de cote transfert'
  },
  {
    section:'Questions pratiques',
    title:'Pourquoi mon virement ne compte-t-il pas comme une dépense ?',
    body:'L’argent vous appartient toujours. Le virement de 100 € apparaît en sortie d’un compte et en entrée de l’autre. Pour voir les deux mouvements, ouvrez « Comptes ». L’outil enregistre le virement. Vous devez effectuer le transfert auprès de votre banque.',
    target:'operations',
    keywords:'virement transfert deplacer compte livret epargne depense banque'
  },
  {
    section:'Questions pratiques',
    title:'Comment lire une simulation ?',
    body:'Dans « Projets », ouvrez « Simulateur ». Indiquez le capital de départ, le versement, le taux annuel et la durée. Pour 100 € versés chaque fin de mois pendant dix ans à 4 %, vous versez 12 000 € et obtenez environ 14 669,59 € dans ce scénario. Le gain brut estimé est de 2 669,59 €. Le rendement réel peut varier.',
    target:'simulateur',
    keywords:'simulation simulateur epargne interets composes taux rendement valeur acquise placement'
  },
  {
    section:'Questions pratiques',
    title:'Comment sauvegarder ou changer d’appareil ?',
    body:'Dans « Réglages », choisissez « Sauvegarder en JSON ». Conservez ce fichier privé, car il contient votre historique en clair. Sur l’autre appareil, choisissez « Restaurer », sélectionnez le fichier et vérifiez le résumé. Sauvegardez le budget présent avant de le remplacer. Le CSV sert à lire les opérations dans un tableur.',
    target:'reglages',
    keywords:'sauvegarde sauvegarder backup export exporter json csv restaurer importer tableur excel telephone'
  },
  {
    section:'Questions pratiques',
    title:'Où sont mes données ?',
    body:'Le budget reste dans le navigateur de cet appareil. Si vous changez de navigateur, utilisez la navigation privée ou effacez les données du site, il peut être inaccessible. Sur un appareil partagé, privilégiez la démo. Pour effacer votre budget, ouvrez « Réglages », puis « Effacer mon budget » et confirmez. Les fichiers exportés restent sur votre appareil.',
    target:'reglages',
    keywords:'donnees confidentialite prive local indexeddb sauvegarde securite effacer supprimer'
  },
  {
    section:'Comprendre les écarts',
    title:'Mon solde ne correspond pas à celui de la banque',
    body:'Ouvrez « Comptes » et choisissez une même date de comparaison. Vérifiez le solde de départ, puis les opérations réalisées depuis cette date. Cherchez d’abord un paiement saisi deux fois, une somme encore prévue ou une erreur de compte. Si vous avez déplacé de l’argent entre deux comptes, utilisez une seule opération de type « Virement ».',
    target:'comptes',
    keywords:'solde banque ecart difference rapprochement transfert virement doublon decouvert'
  },
  {
    section:'Comprendre les écarts',
    title:'Comment modifier une charge régulière ?',
    body:'Dans « Budget », ouvrez la ligne puis « Modifier ». Choisissez « Cette échéance » pour une exception ou « Celle-ci et les suivantes » pour un changement durable. Pour une facture prévue de 80 € réglée en deux fois, enregistrez le premier paiement de 30 € puis gardez 50 € à payer. Si la facture finale est seulement de 30 €, choisissez « Ne plus prévoir le montant restant ».',
    target:'budget',
    keywords:'charge reguliere fixe facture loyer partiel reliquat solder recurrence abonnement'
  },
  {
    section:'Comprendre les écarts',
    title:'Comment prévoir un don ?',
    body:'Ouvrez « Budget », puis « Répartir mes revenus ». Activez « Dons et dîme » si vous le souhaitez. Sélectionnez les revenus concernés et votre pourcentage. Vérifiez le montant proposé puis confirmez. La ligne reste prévue jusqu’au paiement. Pour un don ponctuel, une dépense ordinaire suffit.',
    target:'budget',
    keywords:'don dime generosite pourcentage salaire revenu'
  },
  {
    section:'Comprendre les écarts',
    title:'Comment déplacer de l’argent ou créer un objectif ?',
    body:'Dans « Opérations », choisissez « Ajouter », puis « Virement ». Sélectionnez le compte de départ, le compte d’arrivée et le montant. Pour un objectif, ouvrez « Projets », puis « Nouveau projet ». Indiquez la somme visée, la date et le compte. Si la mensualité proposée est trop élevée, essayez une autre échéance.',
    target:'projets',
    keywords:'deplacer transfert virement objectif projet epargne mensualite echeance'
  },
  {
    section:'Comprendre les écarts',
    title:'Petit lexique de l’accueil',
    body:'- Prévu · Ce que vous attendez ou comptez payer. Réalisé · Ce qui est déjà arrivé sur votre compte ou en est sorti.\n- Enveloppe · La part du revenu que vous destinez à un usage. Réserve · L’argent déjà mis de côté pour un projet ou une facture.\n- Montant libre · Le solde de tous vos comptes après retrait des sommes réservées. Pensez aussi aux échéances à venir.\n- Écart · Avec 200 € de courses prévues et 230 € dépensés, vous dépassez votre prévision de 30 €. Ouvrez la catégorie pour retrouver chaque achat.\n- Solde prévisionnel · Le solde estimé après les opérations encore attendues. Une simple enveloppe sans opération prévue ne change pas cette estimation.',
    target:'accueil',
    keywords:'glossaire lexique definition prevu realise enveloppe reserve montant libre ecart solde previsionnel facture'
  }
]
const articles=HELP_ARTICLES
