/**
 * Verbum — Mémorisation & Maîtrise des Écritures
 * Développé par Benjamin Minko
 * Vanilla JavaScript ES6+
 */

(function () {
  'use strict';

  // ==========================================================================
  // 1. Base de données biblique (Corpus riche de versets fondamentaux)
  // ==========================================================================
  // Canon protestant francophone : l’index couvre les 66 livres, même si le
  // corpus de mémorisation n’en propose pas encore pour chacun.
  const BIBLE_BOOKS = [
    'Genèse', 'Exode', 'Lévitique', 'Nombres', 'Deutéronome', 'Josué', 'Juges', 'Ruth',
    '1 Samuel', '2 Samuel', '1 Rois', '2 Rois', '1 Chroniques', '2 Chroniques', 'Esdras',
    'Néhémie', 'Esther', 'Job', 'Psaumes', 'Proverbes', 'Ecclésiaste', 'Cantique des cantiques',
    'Ésaïe', 'Jérémie', 'Lamentations', 'Ézéchiel', 'Daniel', 'Osée', 'Joël', 'Amos',
    'Abdias', 'Jonas', 'Michée', 'Nahum', 'Habacuc', 'Sophonie', 'Aggée', 'Zacharie',
    'Malachie', 'Matthieu', 'Marc', 'Luc', 'Jean', 'Actes', 'Romains', '1 Corinthiens',
    '2 Corinthiens', 'Galates', 'Éphésiens', 'Philippiens', 'Colossiens', '1 Thessaloniciens',
    '2 Thessaloniciens', '1 Timothée', '2 Timothée', 'Tite', 'Philémon', 'Hébreux', 'Jacques',
    '1 Pierre', '2 Pierre', '1 Jean', '2 Jean', '3 Jean', 'Jude', 'Apocalypse'
  ];

  const BIBLE_VERSES = [
    {
      id: "ps-91-1",
      book: "Psaumes",
      chapter: 91,
      verse: 1,
      ref: "Psaumes 91:1",
      theme: "Paix & Protection",
      text_lsg: "Celui qui demeure sous l'abri du Très-Haut repose à l'ombre du Tout-Puissant.",
      text_pdv: "Celui qui s'abrite auprès du Dieu très-haut se repose à l'ombre du Tout-Puissant.",
      clues: [
        "Ancien Testament, recueil poétique et hymnique de louange et de prière.",
        "Le psaume par excellence invoqué pour la protection divine et le refuge spirituel.",
        "Chapitre 91, tout premier verset de ce célèbre cantique de confiance."
      ],
      context: "Ce psaume célèbre la sécurité inaltérable de celui qui choisit l'Éternel comme demeure et rempart."
    },
    {
      id: "ps-23-1",
      book: "Psaumes",
      chapter: 23,
      verse: 1,
      ref: "Psaumes 23:1",
      theme: "Paix & Protection",
      text_lsg: "L'Éternel est mon berger: je ne manquerai de rien.",
      text_pdv: "Le Seigneur est mon berger, je ne manque de rien.",
      clues: [
        "Ancien Testament, attribué au roi David dans sa jeunesse pastorale.",
        "L'image poétique la plus universellement connue d'un troupeau conduit par son guide bienveillant.",
        "Chapitre 23, tout premier verset."
      ],
      context: "David s'appuie sur son passé de berger pour exprimer la sollicitude et la fidélité infaillible de Dieu."
    },
    {
      id: "ps-119-105",
      book: "Psaumes",
      chapter: 119,
      verse: 105,
      ref: "Psaumes 119:105",
      theme: "Sagesse & Vérité",
      text_lsg: "Ta parole est une lampe à mes pieds, et une lumière sur mon sentier.",
      text_pdv: "Ta parole est une lampe qui guide mes pas, une lumière sur mon chemin.",
      clues: [
        "Ancien Testament, le plus long de tous les chapitres de la Bible.",
        "Un poème acrostiche dédié tout entier à la beauté de la loi et de la révélation divine.",
        "Section 'Noun' du Psaume 119, verset 105."
      ],
      context: "La Parole divine éclaire à la fois le pas immédiat (la lampe) et la direction générale de l'existence (la lumière)."
    },
    {
      id: "ps-46-1",
      book: "Psaumes",
      chapter: 46,
      verse: 1,
      ref: "Psaumes 46:1",
      theme: "Victoire & Force",
      text_lsg: "Dieu est pour nous un refuge et un appui, un secours qui ne manque jamais dans la détresse.",
      text_pdv: "Dieu est pour nous un refuge et un soutien, une aide toujours présente dans les difficultés.",
      clues: [
        "Ancien Testament, cantique composé pour les fils de Koré.",
        "A inspiré le fameux hymne de la Réforme 'C'est un rempart que notre Dieu'.",
        "Psaume 46, verset d'introduction."
      ],
      context: "Une affirmation inébranlable que même si la terre tremblait, l'abri divin demeure souverain."
    },
    {
      id: "ps-121-1-2",
      book: "Psaumes",
      chapter: 121,
      verse: 1,
      ref: "Psaumes 121:1-2",
      theme: "Paix & Protection",
      text_lsg: "Je lève mes yeux vers les montagnes: d'où me viendra le secours? Le secours me vient de l'Éternel, qui a fait les cieux et la terre.",
      text_pdv: "Je lève les yeux vers les collines: d'où me viendra le secours? Le secours me vient du Seigneur, qui a fait le ciel et la terre.",
      clues: [
        "Ancien Testament, fait partie des 'Cantiques des montées' chantés par les pèlerins montant à Jérusalem.",
        "Question existentielle sur l'origine du secours véritable face aux dangers du voyage.",
        "Psaume 121, versets 1 et 2."
      ],
      context: "Le croyant ne place pas son espoir dans les collines fortifiées ou païennes, mais dans le Créateur souverain."
    },
    {
      id: "pr-3-5-6",
      book: "Proverbes",
      chapter: 3,
      verse: 5,
      ref: "Proverbes 3:5-6",
      theme: "Foi & Confiance",
      text_lsg: "Confie-toi en l'Éternel de tout ton cœur, et ne t'appuie pas sur ta sagesse; reconnais-le dans toutes tes voies, et il aplanira tes sentiers.",
      text_pdv: "Mets ta confiance dans le Seigneur de tout ton cœur, ne t'appuie pas sur ta propre intelligence. Dans tout ce que tu fais, reconnais-le, et il guidera tes pas.",
      clues: [
        "Ancien Testament, livre sapienzial attribué au roi Salomon.",
        "Enseignement adressé à un fils sur les limites de la seule raison humaine face à la providence.",
        "Chapitre 3 des Proverbes, versets 5 et 6."
      ],
      context: "L'abandon à la sagesse divine préserve de l'arrogance intellectuelle et ouvre la voie droite."
    },
    {
      id: "pr-4-23",
      book: "Proverbes",
      chapter: 4,
      verse: 23,
      ref: "Proverbes 4:23",
      theme: "Sagesse & Vérité",
      text_lsg: "Garde ton cœur plus que toute autre chose, car de lui jaillissent les sources de la vie.",
      text_pdv: "Veille sur ton cœur plus que sur toute autre chose, car c'est de lui que dépend toute ta vie.",
      clues: [
        "Ancien Testament, recueil de sentences morales et spirituelles.",
        "L'organe central de la pensée, des affections et de la volonté doit être gardé comme une forteresse.",
        "Proverbes 4, verset 23."
      ],
      context: "Dans la pensée hébraïque, le cœur est le centre décisionnel de l'être intérieur d'où émanent toutes les orientations vitales."
    },
    {
      id: "pr-18-10",
      book: "Proverbes",
      chapter: 18,
      verse: 10,
      ref: "Proverbes 18:10",
      theme: "Paix & Protection",
      text_lsg: "Le nom de l'Éternel est une tour forte; le juste s'y réfugie, et se trouve en sûreté.",
      text_pdv: "Le nom du Seigneur est une forteresse solide: le juste y court et il est protégé.",
      clues: [
        "Ancien Testament, livre de Salomon.",
        "Une métaphore militaire antique décrivant le Nom divin comme un donjon imprenable.",
        "Proverbes chapitre 18, verset 10."
      ],
      context: "Le 'Nom' représente le caractère, l'autorité et la fidélité éprouvée du Dieu vivant."
    },
    {
      id: "es-40-31",
      book: "Ésaïe",
      chapter: 40,
      verse: 31,
      ref: "Ésaïe 40:31",
      theme: "Victoire & Force",
      text_lsg: "Mais ceux qui se confient en l'Éternel renouvellent leur force. Ils prennent le vol comme les aigles; ils courent, et ne se lassent point; ils marchent, et ne se fatiguent point.",
      text_pdv: "Mais ceux qui mettent leur espoir dans le Seigneur reçoivent des forces nouvelles. Ils s'élèvent comme sur des ailes d'aigle, ils courent sans se fatiguer, ils marchent sans perdre courage.",
      clues: [
        "Ancien Testament, grand prophète messianique d'Israël.",
        "Message de consolation adressé au peuple épuisé en exil avec l'image majestueuse de l'aigle en plein essor.",
        "Chapitre 40, verset final 31."
      ],
      context: "L'attente active du Seigneur transcende la lassitude naturelle par une vigueur surnaturelle renouvelée."
    },
    {
      id: "es-41-10",
      book: "Ésaïe",
      chapter: 41,
      verse: 10,
      ref: "Ésaïe 41:10",
      theme: "Foi & Confiance",
      text_lsg: "Ne crains rien, car je suis avec toi; ne promène pas des regards inquiets, car je suis ton Dieu; je te fortifie, je viens à ton secours, je te soutiens de ma droite triomphante.",
      text_pdv: "N'aie pas peur, je suis avec toi! Ne sois pas troublé, je suis ton Dieu! Je te rends fort, je viens à ton aide, je te soutiens de ma main droite victorieuse.",
      clues: [
        "Ancien Testament, parole prophétique de délivrance et d'alliance.",
        "L'ordre divin réitéré 'Ne crains rien' appuyé sur la promesse de la Présence active.",
        "Ésaïe 41, verset 10."
      ],
      context: "La fin de l'inquiétude ne découle pas d'une absence d'épreuves, mais de la main victorieuse qui nous soutient."
    },
    {
      id: "jr-29-11",
      book: "Jérémie",
      chapter: 29,
      verse: 11,
      ref: "Jérémie 29:11",
      theme: "Espérance",
      text_lsg: "Car je connais les projets que j'ai formés sur vous, dit l'Éternel, projets de paix et non de malheur, afin de vous donner un avenir et de l'espérance.",
      text_pdv: "Moi, le Seigneur, je sais bien quels projets j'ai pour vous: ce sont des projets de paix et non de malheur, je veux vous donner un avenir plein d'espoir.",
      clues: [
        "Ancien Testament, prophète souvent surnommé 'le prophète pleureur' écrivant aux exilés de Babylone.",
        "Une promesse souveraine d'avenir lumineux écrite au cœur d'une lettre pastorale adressée à des captifs.",
        "Jérémie chapitre 29, verset 11."
      ],
      context: "Au moment même où les circonstances semblaient désespérées, Dieu révèle que ses desseins ultimes sont bienveillance et paix."
    },
    {
      id: "lam-3-22-23",
      book: "Lamentations",
      chapter: 3,
      verse: 22,
      ref: "Lamentations 3:22-23",
      theme: "Amour & Grâce",
      text_lsg: "Les bontés de l'Éternel ne sont pas épuisées, ses compassions ne sont pas à leur terme; elles se renouvellent chaque matin. Oh! que ta fidélité est grande!",
      text_pdv: "Les bontés du Seigneur ne sont pas finies, sa tendresse n'est pas épuisée. Elle recommence chaque matin. Oui, ta fidélité est grande!",
      clues: [
        "Ancien Testament, livre de deuil poétique suite à la destruction de Jérusalem.",
        "Le point culminant d'espérance situé exactement au centre d'un recueil de larmes.",
        "Lamentations chapitre 3, versets 22 et 23."
      ],
      context: "Chaque aube apporte un renouvellement immérité de la bienveillance divine, indépendamment de la nuit traversée."
    },
    {
      id: "jos-1-9",
      book: "Josué",
      chapter: 1,
      verse: 9,
      ref: "Josué 1:9",
      theme: "Victoire & Force",
      text_lsg: "Ne t'ai-je pas donné cet ordre: Fortifie-toi et prends courage? Ne t'effraie point et ne t'épouvante point, car l'Éternel, ton Dieu, est avec toi dans tout ce que tu entreprendras.",
      text_pdv: "Je te le répète: sois fort et courageux! N'aie pas peur et ne tremble pas, car moi, le Seigneur ton Dieu, je serai avec toi partout où tu iras.",
      clues: [
        "Ancien Testament, livre historique relatant l'entrée en terre promise.",
        "Commission divine solennelle transmise au successeur de Moïse avant de traverser le Jourdain.",
        "Josué chapitre 1, verset 9."
      ],
      context: "Le courage n'est pas l'absence de danger, mais l'obéissance audacieuse ancrée dans la présence promise de Dieu."
    },
    {
      id: "mt-6-33",
      book: "Matthieu",
      chapter: 6,
      verse: 33,
      ref: "Matthieu 6:33",
      theme: "Foi & Confiance",
      text_lsg: "Cherchez premièrement le royaume et la justice de Dieu; et toutes ces choses vous seront données par-dessus.",
      text_pdv: "Cherchez d'abord le Royaume de Dieu et ce qui est juste à ses yeux, et Dieu vous donnera tout le reste en plus.",
      clues: [
        "Nouveau Testament, premier Évangile synoptique.",
        "Extrait du Sermon sur la montagne, réponse magistrale de Jésus à l'inquiétude matérielle.",
        "Matthieu chapitre 6, verset 33."
      ],
      context: "L'inversion radicale des priorités : mettre le Royaume au centre transforme toutes les autres nécessités en dons gracieux."
    },
    {
      id: "mt-11-28",
      book: "Matthieu",
      chapter: 11,
      verse: 28,
      ref: "Matthieu 11:28",
      theme: "Paix & Protection",
      text_lsg: "Venez à moi, vous tous qui êtes fatigués et chargés, et je vous donnerai du repos.",
      text_pdv: "Venez à moi, vous tous qui êtes fatigués de porter un lourd fardeau, et je vous donnerai le repos.",
      clues: [
        "Nouveau Testament, parole directe du Christ s'adressant aux cœurs écrasés par la vie ou le légalisme.",
        "L'invitation universelle au repos de l'âme sous son joug doux et léger.",
        "Matthieu chapitre 11, verset 28."
      ],
      context: "Jésus offre un repos profond et intérieur que ni les efforts religieux ni les solutions humaines ne peuvent procurer."
    },
    {
      id: "mt-28-19-20",
      book: "Matthieu",
      chapter: 28,
      verse: 19,
      ref: "Matthieu 28:19-20",
      theme: "Sagesse & Vérité",
      text_lsg: "Allez, faites de toutes les nations des disciples, les baptisant au nom du Père, du Fils et du Saint-Esprit, et enseignez-leur à observer tout ce que je vous ai prescrit. Et voici, je suis avec vous tous les jours, jusqu'à la fin du monde.",
      text_pdv: "Allez donc! De toutes les nations faites des disciples. Baptisez-les au nom du Père, du Fils et de l'Esprit Saint. Apprenez-leur à garder tout ce que je vous ai commandé. Et moi, je suis avec vous tous les jours jusqu'à la fin du monde.",
      clues: [
        "Nouveau Testament, conclusion triomphante du premier Évangile.",
        "Connue sous le titre de la 'Grande Commission' donnée par le Christ ressuscité en Galilée.",
        "Matthieu chapitre 28, versets 19 et 20."
      ],
      context: "L'ordre missionnaire mondial soutenu par la promesse indéfectible de la présence du Christ à travers les âges."
    },
    {
      id: "jn-1-1",
      book: "Jean",
      chapter: 1,
      verse: 1,
      ref: "Jean 1:1",
      theme: "Sagesse & Vérité",
      text_lsg: "Au commencement était la Parole, et la Parole était avec Dieu, et la Parole était Dieu.",
      text_pdv: "Au commencement, la Parole existait déjà. La Parole était avec Dieu et la Parole était Dieu.",
      clues: [
        "Nouveau Testament, le quatrième Évangile, dit théologique et spirituel.",
        "Prologue grandiose faisant écho direct à la Genèse en révélant le Verbe éternel incarné.",
        "Jean chapitre 1, verset 1."
      ],
      context: "Origine du nom 'Verbum' : la Parole divine préexistante qui s'est faite chair pour éclairer tout homme."
    },
    {
      id: "jn-3-16",
      book: "Jean",
      chapter: 3,
      verse: 16,
      ref: "Jean 3:16",
      theme: "Amour & Grâce",
      text_lsg: "Car Dieu a tant aimé le monde qu'il a donné son Fils unique, afin que quiconque croit en lui ne périsse point, mais qu'il ait la vie éternelle.",
      text_pdv: "Oui, Dieu a tellement aimé le monde qu'il a donné son Fils unique, afin que tous ceux qui croient en lui ne meurent pas mais aient la vie éternelle.",
      clues: [
        "Nouveau Testament, souvent qualifié de 'l'Évangile en miniature' ou du verset le plus célèbre au monde.",
        "Entretien nocturne entre Jésus et Nicodème, docteur de la loi.",
        "Jean chapitre 3, verset 16."
      ],
      context: "La synthèse suprême du plan du salut motivé par l'amour inconditionnel du Père pour l'humanité."
    },
    {
      id: "jn-8-32",
      book: "Jean",
      chapter: 8,
      verse: 32,
      ref: "Jean 8:32",
      theme: "Sagesse & Vérité",
      text_lsg: "Vous connaîtrez la vérité, et la vérité vous affranchira.",
      text_pdv: "Vous connaîtrez la vérité et la vérité vous rendra libres.",
      clues: [
        "Nouveau Testament, Évangile selon saint Jean.",
        "Discours de Jésus sur la liberté spirituelle authentique face à l'illusion du péché.",
        "Jean chapitre 8, verset 32."
      ],
      context: "La vérité n'est pas un concept abstrait, mais une personne et une parole qui brisent toute chaîne intérieure."
    },
    {
      id: "jn-14-6",
      book: "Jean",
      chapter: 14,
      verse: 6,
      ref: "Jean 14:6",
      theme: "Sagesse & Vérité",
      text_lsg: "Jésus lui dit: Je suis le chemin, la vérité, et la vie. Nul ne vient au Père que par moi.",
      text_pdv: "Jésus lui répond: C'est moi qui suis le chemin, la vérité et la vie. Personne ne va au Père sans passer par moi.",
      clues: [
        "Nouveau Testament, discours d'adieu dans la chambre haute avant la Passion.",
        "Réponse à l'apôtre Thomas contenant l'une des 7 déclarations exclusives 'Je Suis'.",
        "Jean chapitre 14, verset 6."
      ],
      context: "Le Christ ne montre pas simplement la voie : Il est la voie vivante reliant l'homme au Père."
    },
    {
      id: "jn-15-5",
      book: "Jean",
      chapter: 15,
      verse: 5,
      ref: "Jean 15:5",
      theme: "Foi & Confiance",
      text_lsg: "Je suis le cep, vous êtes les sarments. Celui qui demeure en moi et en qui je demeure porte beaucoup de fruit, car sans moi vous ne pouvez rien faire.",
      text_pdv: "Moi, je suis la vigne, et vous, vous êtes les branches. Si quelqu'un reste attaché à moi comme je reste attaché à lui, il porte beaucoup de fruits. En effet, sans moi, vous ne pouvez rien faire.",
      clues: [
        "Nouveau Testament, allégorie viticole de la communion spirituelle intime.",
        "Jésus rappelle l'absolue dépendance vitale de la branche envers le tronc pour fructifier.",
        "Jean chapitre 15, verset 5."
      ],
      context: "L'énergie spirituelle et la fécondité d'une vie chrétienne dépendent entièrement de l'attachement quotidien à Christ."
    },
    {
      id: "rm-8-28",
      book: "Romains",
      chapter: 8,
      verse: 28,
      ref: "Romains 8:28",
      theme: "Foi & Confiance",
      text_lsg: "Nous savons, du reste, que toutes choses concourent au bien de ceux qui aiment Dieu, de ceux qui sont appelés selon son dessein.",
      text_pdv: "Nous savons aussi que Dieu fait concourir toutes choses au bien de ceux qui l'aiment, de ceux qu'il a appelés selon son projet.",
      clues: [
        "Nouveau Testament, épître maîtresse de l'apôtre Paul à la communauté de Rome.",
        "L'assurance souveraine que même les épreuves sont orchestrées par la grâce pour le bien éternel.",
        "Romains chapitre 8, verset 28."
      ],
      context: "Un ancrage inébranlable dans la providence de Dieu, qui tisse la trame des événements vers une finalité bénie."
    },
    {
      id: "rm-8-38-39",
      book: "Romains",
      chapter: 8,
      verse: 38,
      ref: "Romains 8:38-39",
      theme: "Amour & Grâce",
      text_lsg: "Car j'ai l'assurance que ni la mort ni la vie, ni les anges ni les dominations, ni les choses présentes ni les choses à venir, ni les puissances, ni la hauteur, ni la profondeur, ni aucune autre créature ne pourra nous séparer de l'amour de Dieu manifesté en Jésus-Christ notre Seigneur.",
      text_pdv: "Oui, j'en suis sûr: ni la mort, ni la vie, ni les anges, ni d'autres autorités, ni le présent, ni l'avenir, ni aucune puissance, ni les forces du ciel, ni les forces des profondeurs, ni aucune autre chose créée, rien ne pourra nous séparer de l'amour que Dieu nous a montré en Jésus-Christ notre Seigneur.",
      clues: [
        "Nouveau Testament, hymne triomphal culminant de l'épître aux Romains.",
        "Paul énumère dix puissances cosmiques et temporelles pour clamer la victoire absolue de l'amour divin.",
        "Romains chapitre 8, versets 38 et 39."
      ],
      context: "Aucune force visible ou invisible ne peut briser le lien indestructible scellé par le sacrifice du Christ."
    },
    {
      id: "rm-12-2",
      book: "Romains",
      chapter: 12,
      verse: 2,
      ref: "Romains 12:2",
      theme: "Sagesse & Vérité",
      text_lsg: "Ne vous conformez pas au siècle présent, mais soyez transformés par le renouvellement de l'intelligence, afin que vous discerniez quelle est la volonté de Dieu, ce qui est bon, agréable et parfait.",
      text_pdv: "Ne suivez pas les habitudes du monde actuel, mais laissez Dieu vous transformer en renouvelant votre intelligence. Alors vous pourrez discerner ce que Dieu veut, ce qui est bon, ce qui lui plaît, ce qui est parfait.",
      clues: [
        "Nouveau Testament, passage pratique sur la consécration de l'esprit et la métamorphose intérieure.",
        "L'appel à ne pas entrer dans le moule de l'époque mais à laisser la Parole recalibrer nos pensées.",
        "Romains chapitre 12, verset 2."
      ],
      context: "La vie chrétienne commence par une transformation cognitive profonde orientée vers la volonté parfaite de Dieu."
    },
    {
      id: "1co-13-4-7",
      book: "1 Corinthiens",
      chapter: 13,
      verse: 4,
      ref: "1 Corinthiens 13:4-7",
      theme: "Amour & Grâce",
      text_lsg: "L'amour est patient, il est plein de bonté; l'amour n'est point envieux; l'amour ne se vante point, il ne s'enfle point d'orgueil, il ne fait rien de malhonnête, il ne cherche point son intérêt, il ne s'irrite point, il ne soupçonne point le mal, il ne se réjouit point de l'injustice, mais il se réjouit de la vérité; il excuse tout, il croit tout, il espère tout, il supporte tout.",
      text_pdv: "L'amour est patient, il est plein de bonté. L'amour n'est pas jaloux, il ne se vante pas, il ne s'enfle pas d'orgueil. L'amour ne fait rien de honteux, il ne cherche pas son propre intérêt, il ne s'emporte pas, il n'entretient pas de rancune. Il ne se réjouit pas de l'injustice, mais il trouve sa joie dans la vérité. L'amour pardonne tout, il croit tout, il espère tout, il endure tout.",
      clues: [
        "Nouveau Testament, le légendaire 'Hymne à l'amour' de Paul.",
        "Définit l'Agapé non comme une émotion passagère, mais comme une pratique active et désintéressée.",
        "1 Corinthiens chapitre 13, versets 4 à 7."
      ],
      context: "Sans l'amour, tous les dons d'éloquence, de foi ou de connaissance ne sont qu'une cymbale retentissante sans valeur durable."
    },
    {
      id: "2co-5-17",
      book: "2 Corinthiens",
      chapter: 5,
      verse: 17,
      ref: "2 Corinthiens 5:17",
      theme: "Amour & Grâce",
      text_lsg: "Si quelqu'un est en Christ, il est une nouvelle créature. Les choses anciennes sont passées; voici, toutes choses sont devenues nouvelles.",
      text_pdv: "Si quelqu'un est uni au Christ, il est une nouvelle créature: les choses anciennes sont passées, voici, ce qui est nouveau est déjà là.",
      clues: [
        "Nouveau Testament, épître de Paul consacrée au ministère de la réconciliation.",
        "La proclamation de la régénération intérieure totale et du nouveau départ en Christ.",
        "2 Corinthiens chapitre 5, verset 17."
      ],
      context: "L'union avec le Christ n'est pas une simple amélioration morale, mais une recréation ontologique par la grâce."
    },
    {
      id: "2co-12-9",
      book: "2 Corinthiens",
      chapter: 12,
      verse: 9,
      ref: "2 Corinthiens 12:9",
      theme: "Victoire & Force",
      text_lsg: "Et il m'a dit: Ma grâce te suffit, car ma puissance s'accomplit dans la faiblesse. Je me glorifierai donc bien plus volontiers de mes faiblesses, afin que la puissance de Christ repose sur moi.",
      text_pdv: "Mais le Seigneur m'a dit: Ma grâce te suffit, car ma puissance donne toute sa mesure dans la faiblesse. C'est pourquoi je me vanterai bien plus volontiers de mes faiblesses, pour que la puissance du Christ habite en moi.",
      clues: [
        "Nouveau Testament, confidence poignante de Paul au sujet de son 'écharde dans la chair'.",
        "Le paradoxe divin : la force du ciel resplendit là où les capacités humaines s'effacent.",
        "2 Corinthiens chapitre 12, verset 9."
      ],
      context: "La dépendance humble vis-à-vis de la grâce devient le canal par lequel la force du Ressuscité se déploie sans entrave."
    },
    {
      id: "ga-5-22-23",
      book: "Galates",
      chapter: 5,
      verse: 22,
      ref: "Galates 5:22-23",
      theme: "Sagesse & Vérité",
      text_lsg: "Mais le fruit de l'Esprit, c'est l'amour, la joie, la paix, la patience, la bonté, la bénignité, la fidélité, la douceur, la tempérance; la loi n'est pas contre ces choses.",
      text_pdv: "Mais ce que l'Esprit Saint produit, c'est: amour, joie, paix, patience, bonté, bienveillance, fidélité, douceur, maîtrise de soi. La loi n'est certes pas contre de telles choses!",
      clues: [
        "Nouveau Testament, épître adressée aux églises de Galatie sur la liberté chrétienne.",
        "L'énumération des 9 vertus organiques produites par la vie selon l'Esprit.",
        "Galates chapitre 5, versets 22 et 23."
      ],
      context: "Le fruit ne se force pas par l'effort charnel ; il mûrit naturellement chez celui qui marche selon l'Esprit."
    },
    {
      id: "ep-2-8-9",
      book: "Éphésiens",
      chapter: 2,
      verse: 8,
      ref: "Éphésiens 2:8-9",
      theme: "Amour & Grâce",
      text_lsg: "Car c'est par la grâce que vous êtes sauvés, par le moyen de la foi. Et cela ne vient pas de vous, c'est le don de Dieu. Ce n'est point par les œuvres, afin que personne ne se glorifie.",
      text_pdv: "Car c'est par la grâce que vous êtes sauvés, par le moyen de la foi. Cela ne vient pas de vous, c'est le don de Dieu. Ce n'est pas le résultat de vos efforts, personne ne peut donc se vanter.",
      clues: [
        "Nouveau Testament, la charte théologique du salut immérité écrite depuis la prison romaine.",
        "La distinction fondamentale entre le don gratuit de Dieu et toute tentative humaine d'auto-justification.",
        "Éphésiens chapitre 2, versets 8 et 9."
      ],
      context: "Le salut repose sur l'œuvre parfaite accomplie à la croix, reçue comme un cadeau immérité par la foi seule."
    },
    {
      id: "ph-4-6-7",
      book: "Philippiens",
      chapter: 4,
      verse: 6,
      ref: "Philippiens 4:6-7",
      theme: "Paix & Protection",
      text_lsg: "Ne vous inquiétez de rien; mais en toute chose faites connaître vos besoins à Dieu par des prières et des supplications, avec des actions de grâces. Et la paix de Dieu, qui surpasse toute intelligence, gardera vos cœurs et vos pensées en Jésus-Christ.",
      text_pdv: "Ne vous inquiétez de rien, mais en toute circonstance demandez à Dieu dans la prière ce qu'il vous faut, et dites-lui merci. Et la paix de Dieu, qui dépasse tout ce qu'on peut imaginer, gardera votre cœur et vos pensées unis au Christ Jésus.",
      clues: [
        "Nouveau Testament, l'Épître de la joie écrite dans les fers.",
        "L'antidote biblique à l'anxiété : la prière d'action de grâces qui installe la sentinelle de la paix divine.",
        "Philippiens chapitre 4, versets 6 et 7."
      ],
      context: "La paix de Dieu agit comme une garde militaire autour de nos émotions et de notre esprit contre l'angoisse."
    },
    {
      id: "ph-4-13",
      book: "Philippiens",
      chapter: 4,
      verse: 13,
      ref: "Philippiens 4:13",
      theme: "Victoire & Force",
      text_lsg: "Je puis tout par celui qui me fortifie.",
      text_pdv: "Je peux tout grâce à celui qui me rend fort.",
      clues: [
        "Nouveau Testament, lettre de Paul aux Philippiens.",
        "Affirmation de contentement et d'endurance face à l'abondance comme face à la disette.",
        "Philippiens chapitre 4, verset 13."
      ],
      context: "Paul n'affirme pas une puissance magique, mais sa capacité à tout affronter et endurer par la force du Christ."
    },
    {
      id: "2tm-1-7",
      book: "2 Timothée",
      chapter: 1,
      verse: 7,
      ref: "2 Timothée 1:7",
      theme: "Victoire & Force",
      text_lsg: "Car ce n'est pas un esprit de timidité que Dieu nous a donné, mais un esprit de force, d'amour et de sagesse.",
      text_pdv: "En effet, l'Esprit que Dieu nous a donné ne fait pas de nous des lâches. Au contraire, cet Esprit nous remplit de force, d'amour et de maîtrise de soi.",
      clues: [
        "Nouveau Testament, testament spirituel de Paul adressé à son jeune collaborateur Timothée.",
        "Rappelle la nature de l'Esprit saint face à la peur et aux intimidations du monde extérieur.",
        "2 Timothée chapitre 1, verset 7."
      ],
      context: "La timidité paralysante ne vient pas de Dieu : son Esprit équipe le croyant de fermeté, d'amour et de calme discernement."
    },
    {
      id: "he-11-1",
      book: "Hébreux",
      chapter: 11,
      verse: 1,
      ref: "Hébreux 11:1",
      theme: "Foi & Confiance",
      text_lsg: "Or la foi est une ferme assurance des choses qu'on espère, une démonstration de celles qu'on ne voit pas.",
      text_pdv: "Mettre sa foi en Dieu, c'est être sûr de ce qu'on espère, c'est être convaincu de ce qu'on ne voit pas.",
      clues: [
        "Nouveau Testament, grande lettre sacerdotale sur la supériorité de la nouvelle alliance.",
        "L'ouverture du célèbre panthéon des héros de la foi d'Hébreux 11.",
        "Hébreux chapitre 11, verset 1."
      ],
      context: "La foi n'est pas un espoir vague mais une certitude substantielle qui anticipe les réalités invisibles de Dieu."
    },
    {
      id: "jc-1-22",
      book: "Jacques",
      chapter: 1,
      verse: 22,
      ref: "Jacques 1:22",
      theme: "Sagesse & Vérité",
      text_lsg: "Mettez en pratique la parole, et ne vous bornez pas à l'écouter, en vous trompant vous-mêmes par de faux raisonnements.",
      text_pdv: "Ne vous contentez pas d'écouter la parole, mettez-la en pratique! Sinon, vous vous trompez vous-mêmes.",
      clues: [
        "Nouveau Testament, épître pratique et incisive de Jacques, frère du Seigneur.",
        "L'avertissement contre l'illusion d'une orthodoxie passive qui n'engendre pas d'obéissance concrète.",
        "Jacques chapitre 1, verset 22."
      ],
      context: "La Parole de Dieu est un miroir destiné à conduire à l'action fidèle, et non à une contemplation stérile."
    },
    {
      id: "1pi-5-7",
      book: "1 Pierre",
      chapter: 5,
      verse: 7,
      ref: "1 Pierre 5:7",
      theme: "Paix & Protection",
      text_lsg: "Et déchargez-vous sur lui de tous vos soucis, car lui-même prend soin de vous.",
      text_pdv: "Déchargez-vous sur lui de tous vos soucis, car il prend soin de vous.",
      clues: [
        "Nouveau Testament, première épître de l'apôtre Pierre aux croyants dispersés et persécutés.",
        "L'injonction pastorale de transférer le fardeau de nos angoisses sur les épaules bienveillantes du Père.",
        "1 Pierre chapitre 5, verset 7."
      ],
      context: "Dieu ne nous demande pas de porter l'anxiété du lendemain : sa providence active veille sur chacun de ses enfants."
    },
    {
      id: "1jn-4-18",
      book: "1 Jean",
      chapter: 4,
      verse: 18,
      ref: "1 Jean 4:18",
      theme: "Amour & Grâce",
      text_lsg: "La crainte n'est pas dans l'amour, mais l'amour parfait bannit la crainte; car la crainte suppose un châtiment, et celui qui craint n'est pas parfait dans l'amour.",
      text_pdv: "Il n'y a pas de peur dans l'amour. Au contraire, l'amour parfait chasse la peur. En effet, la peur suppose la punition, et celui qui a peur n'est pas parfait dans l'amour.",
      clues: [
        "Nouveau Testament, première lettre de l'apôtre Jean axée sur la communion fraternelle et la lumière.",
        "L'affirmation révolutionnaire que l'amour authentique dissipe toute terreur du jugement.",
        "1 Jean chapitre 4, verset 18."
      ],
      context: "Quand le croyant prend conscience de la plénitude de l'amour de Dieu pour lui, la peur du châtiment s'évanouit."
    },
    {
      id: "ap-3-20",
      book: "Apocalypse",
      chapter: 3,
      verse: 20,
      ref: "Apocalypse 3:20",
      theme: "Amour & Grâce",
      text_lsg: "Voici, je me tiens à la porte, et je frappe. Si quelqu'un entend ma voix et ouvre la porte, j'entrerai chez lui, je souperai avec lui, et lui avec moi.",
      text_pdv: "Écoute, je me tiens à la porte et je frappe. Si quelqu'un entend ma voix et ouvre la porte, j'entrerai chez lui, je prendrai le repas avec lui et lui avec moi.",
      clues: [
        "Nouveau Testament, le livre de la Révélation prophétique de saint Jean sur l'île de Patmos.",
        "Lettre poignante à l'église tiède de Laodicée où le Christ attend humblement à la porte du cœur.",
        "Apocalypse chapitre 3, verset 20."
      ],
      context: "Une scène de grâce et d'intimité où le Seigneur sollicite avec douceur la permission de communier avec l'homme."
    },
    {
      id: "gn-1-1",
      book: "Genèse",
      chapter: 1,
      verse: 1,
      ref: "Genèse 1:1",
      theme: "Foi & Confiance",
      text_lsg: "Au commencement, Dieu créa les cieux et la terre.",
      text_pdv: "Au commencement, Dieu crée le ciel et la terre.",
      clues: [
        "Ancien Testament, tout premier livre du Pentateuque.",
        "La déclaration inaugurale de toute l'Écriture affirmant la souveraineté du Créateur sur le cosmos.",
        "Genèse chapitre 1, verset 1."
      ],
      context: "Le fondement de toute vision biblique du monde : l'univers n'est pas le fruit du hasard, mais d'une Parole créatrice intentionnelle."
    },
    {
      id: "ex-14-14",
      book: "Exode",
      chapter: 14,
      verse: 14,
      ref: "Exode 14:14",
      theme: "Paix & Protection",
      text_lsg: "L'Éternel combattra pour vous; et vous, gardez le silence.",
      text_pdv: "Le Seigneur combattra pour vous, et vous, vous n'aurez rien à faire.",
      clues: [
        "Ancien Testament, récit de la sortie d'Égypte sous la conduite de Moïse.",
        "Parole prononcée devant la mer Rouge alors que l'armée de Pharaon encerclait le peuple.",
        "Exode chapitre 14, verset 14."
      ],
      context: "Dans les impasses humaines les plus totales, le calme de la foi laisse place à la délivrance souveraine de Dieu."
    },
    {
      id: "dt-6-4-5",
      book: "Deutéronome",
      chapter: 6,
      verse: 4,
      ref: "Deutéronome 6:4-5",
      theme: "Amour & Grâce",
      text_lsg: "Écoute, Israël! l'Éternel, notre Dieu, est le seul Éternel. Tu aimeras l'Éternel, ton Dieu, de tout ton cœur, de toute ton âme et de toute ta force.",
      text_pdv: "Écoute, Israël! Le Seigneur notre Dieu est l'unique Seigneur. Tu aimeras le Seigneur ton Dieu de tout ton cœur, de tout ton être et de toute ta force.",
      clues: [
        "Ancien Testament, cinquième livre de Moïse appelé le 'Shema Israël'.",
        "Jésus lui-même citera ce texte comme le plus grand et le premier de tous les commandements.",
        "Deutéronome chapitre 6, versets 4 et 5."
      ],
      context: "L'unicité de Dieu appelle en réponse un amour entier, sans partage, engageant le cœur, l'âme et l'énergie vitale."
    },
    {
      id: "jos-1-8",
      book: "Josué",
      chapter: 1,
      verse: 8,
      ref: "Josué 1:8",
      theme: "Sagesse & Vérité",
      text_lsg: "Que ce livre de la loi ne s'éloigne point de ta bouche; médite-le jour et nuit, pour agir fidèlement selon tout ce qui y est écrit; car c'est alors que tu auras du succès dans tes entreprises, c'est alors que tu réussiras.",
      text_pdv: "Répète sans cesse les enseignements du livre de la loi. Médite-les jour et nuit, afin d'obéir fidèlement à tout ce qui y est écrit. Alors tu mèneras à bien tes projets et tu réussiras.",
      clues: [
        "Ancien Testament, instruction divine donnée à Josué au seuil de la Terre promise.",
        "Le verset-clé de la méditation biblique vocale ('ne s'éloigne point de ta bouche') jour et nuit.",
        "Josué chapitre 1, verset 8."
      ],
      context: "La méditation biblique authentique murmure la Parole jusqu'à ce qu'elle imprègne la pensée et façonne l'action."
    },
    {
      id: "ps-27-1",
      book: "Psaumes",
      chapter: 27,
      verse: 1,
      ref: "Psaumes 27:1",
      theme: "Victoire & Force",
      text_lsg: "L'Éternel est ma lumière et mon salut: de qui aurais-je crainte? L'Éternel est le soutien de ma vie: de qui aurais-je peur?",
      text_pdv: "Le Seigneur est ma lumière et mon salut, je n'ai peur de personne. Le Seigneur est le protecteur de ma vie, je ne crains rien.",
      clues: [
        "Ancien Testament, cantique de David opposant la lumière divine aux ténèbres de la peur.",
        "Double question rhétorique triomphante : 'de qui aurais-je crainte ? de qui aurais-je peur ?'",
        "Psaume 27, verset 1."
      ],
      context: "Quand Dieu est à la fois clarté, délivrance et rempart, toute terreur terrestre perd son emprise."
    },
    {
      id: "ps-51-12",
      book: "Psaumes",
      chapter: 51,
      verse: 12,
      ref: "Psaumes 51:12",
      theme: "Amour & Grâce",
      text_lsg: "Ô Dieu! crée en moi un cœur pur, renouvelle en moi un esprit bien disposé.",
      text_pdv: "Ô Dieu, crée en moi un cœur pur, redonne-moi un esprit nouveau et ferme.",
      clues: [
        "Ancien Testament, le grand psaume de repentance de David après l'intervention du prophète Nathan.",
        "Utilise le verbe hébreu 'bara' (créer à partir de rien) pour implorer la pureté intérieure.",
        "Psaume 51, verset 12."
      ],
      context: "Le pardon véritable s'accompagne d'une recréation intérieure que seul l'Esprit de Dieu peut opérer."
    },
    {
      id: "ps-119-11",
      book: "Psaumes",
      chapter: 119,
      verse: 11,
      ref: "Psaumes 119:11",
      theme: "Sagesse & Vérité",
      text_lsg: "Je serre ta parole dans mon cœur, afin de ne pas pécher contre toi.",
      text_pdv: "Je garde ta parole dans mon cœur pour ne pas pécher contre toi.",
      clues: [
        "Ancien Testament, extrait de la section 'Beth' du grand psaume dédié aux Écritures.",
        "La devise même de la mémorisation biblique : thésauriser la Parole dans son cœur.",
        "Psaume 119, verset 11."
      ],
      context: "Mémoriser l'Écriture, c'est déposer un trésor vivant au fond de sa conscience pour éclairer chaque choix moral."
    },
    {
      id: "es-53-5",
      book: "Ésaïe",
      chapter: 53,
      verse: 5,
      ref: "Ésaïe 53:5",
      theme: "Amour & Grâce",
      text_lsg: "Mais il était blessé pour nos péchés, brisé pour nos iniquités; le châtiment qui nous donne la paix est tombé sur lui, et c'est par ses meurtrissures que nous sommes guéris.",
      text_pdv: "Pourtant, c'est à cause de nos fautes qu'il a été blessé, c'est à cause de nos péchés qu'il a été écrasé. La punition qui nous donne la paix est tombée sur lui, et c'est par ses blessures que nous sommes guéris.",
      clues: [
        "Ancien Testament, quatrième chant du Serviteur souffrant écrit sept siècles avant la Croix.",
        "Prophétie saisissante de la substitution expiatoire et de la paix acquise par ses blessures.",
        "Ésaïe chapitre 53, verset 5."
      ],
      context: "Le cœur prophétique de l'Ancien Testament annonçant l'œuvre rédemptrice du Messie souffrant."
    },
    {
      id: "mi-6-8",
      book: "Michée",
      chapter: 6,
      verse: 8,
      ref: "Michée 6:8",
      theme: "Sagesse & Vérité",
      text_lsg: "On t'a fait connaître, ô homme, ce qui est bien; et ce que l'Éternel demande de toi, c'est que tu pratiques la justice, que tu aimes la miséricorde, et que tu marches humblement avec ton Dieu.",
      text_pdv: "On t'a fait connaître, ô homme, ce qui est bien, ce que le Seigneur attend de toi: c'est que tu agisses avec justice, que tu aimes la bonté et que tu marches humblement avec ton Dieu.",
      clues: [
        "Ancien Testament, l'un des douze petits prophètes contemporain d'Ésaïe.",
        "Synthèse admirable de la piété authentique en trois piliers : justice, miséricorde et humilité.",
        "Michée chapitre 6, verset 8."
      ],
      context: "Au-delà du formalisme rituel, Dieu désire une vie droite, compatissante et marchant dans une humble intimité avec Lui."
    },
    {
      id: "lc-19-10",
      book: "Luc",
      chapter: 19,
      verse: 10,
      ref: "Luc 19:10",
      theme: "Amour & Grâce",
      text_lsg: "Car le Fils de l'homme est venu chercher et sauver ce qui était perdu.",
      text_pdv: "En effet, le Fils de l'homme est venu chercher et sauver ce qui était perdu.",
      clues: [
        "Nouveau Testament, troisième Évangile synoptique mettant en lumière la compassion universelle du Christ.",
        "Parole prononcée par Jésus à Jéricho dans la maison de Zachée, chef des publicains.",
        "Luc chapitre 19, verset 10."
      ],
      context: "La mission terrestre de Jésus résumée en une phrase : une quête active de grâce envers ceux qui s'étaient égarés."
    },
    {
      id: "ac-1-8",
      book: "Actes",
      chapter: 1,
      verse: 8,
      ref: "Actes 1:8",
      theme: "Victoire & Force",
      text_lsg: "Mais vous recevrez une puissance, le Saint-Esprit survenant sur vous, et vous serez mes témoins à Jérusalem, dans toute la Judée, dans la Samarie, et jusqu'aux extrémités de la terre.",
      text_pdv: "Mais vous allez recevoir une force, celle de l'Esprit Saint qui descendra sur vous. Alors vous serez mes témoins à Jérusalem, dans toute la Judée et la Samarie, et jusqu'au bout du monde.",
      clues: [
        "Nouveau Testament, livre historique de Luc retraçant la naissance de l'Église primitive.",
        "Ultime promesse de Jésus avant son Ascension, traçant le plan géographique de l'évangélisation.",
        "Actes chapitre 1, verset 8."
      ],
      context: "Le témoignage chrétien ne repose pas sur l'éloquence humaine mais sur la dynamique ('dunamis') du Saint-Esprit."
    },
    {
      id: "rm-5-8",
      book: "Romains",
      chapter: 5,
      verse: 8,
      ref: "Romains 5:8",
      theme: "Amour & Grâce",
      text_lsg: "Mais Dieu prouve son amour envers nous, en ce que, lorsque nous étions encore des pécheurs, Christ est mort pour nous.",
      text_pdv: "Mais voici comment Dieu prouve son amour pour nous: le Christ est mort pour nous alors que nous étions encore pécheurs.",
      clues: [
        "Nouveau Testament, épître de Paul aux Romains.",
        "Démontre le caractère prévenant et inconditionnel de l'amour divin manifesté à la Croix.",
        "Romains chapitre 5, verset 8."
      ],
      context: "Dieu n'a pas attendu que nous soyons dignes pour nous aimer : Il nous a aimés au cœur même de notre éloignement."
    },
    {
      id: "1co-10-13",
      book: "1 Corinthiens",
      chapter: 10,
      verse: 13,
      ref: "1 Corinthiens 10:13",
      theme: "Victoire & Force",
      text_lsg: "Aucune tentation ne vous est survenue qui n'ait été humaine, et Dieu, qui est fidèle, ne permettra pas que vous soyez tentés au delà de vos forces; mais avec la tentation il préparera aussi le moyen d'en sortir, afin que vous puissiez la supporter.",
      text_pdv: "Les tentations que vous avez connues ont toutes été d'ordre humain. Mais Dieu est fidèle: il ne permettra pas que vous soyez tentés au-delà de vos forces. Avec la tentation, il vous donnera aussi le moyen d'en sortir et la force de la supporter.",
      clues: [
        "Nouveau Testament, première épître de Paul aux Corinthiens.",
        "Promesse fondamentale de la fidélité de Dieu qui ouvre toujours une issue de secours au sein de l'épreuve.",
        "1 Corinthiens chapitre 10, verset 13."
      ],
      context: "Face à l'épreuve ou à la tentation, le croyant n'est jamais pris au piège sans issue : la fidélité divine veille."
    },
    {
      id: "col-3-23",
      book: "Colossiens",
      chapter: 3,
      verse: 23,
      ref: "Colossiens 3:23",
      theme: "Sagesse & Vérité",
      text_lsg: "Tout ce que vous faites, faites-le de bon cœur, comme pour le Seigneur et non pour des hommes.",
      text_pdv: "Quel que soit votre travail, faites-le de bon cœur, comme pour le Seigneur et non pour des êtres humains.",
      clues: [
        "Nouveau Testament, épître de la captivité adressée aux croyants de Colosses.",
        "La sanctification du travail quotidien accompli avec excellence sous le regard du Seigneur.",
        "Colossiens chapitre 3, verset 23."
      ],
      context: "Chaque tâche humble ou élevée devient un acte d'adoration lorsqu'elle est offerte de tout cœur au Seigneur."
    },
    {
      id: "he-4-12",
      book: "Hébreux",
      chapter: 4,
      verse: 12,
      ref: "Hébreux 4:12",
      theme: "Sagesse & Vérité",
      text_lsg: "Car la parole de Dieu est vivante et efficace, plus tranchante qu'une épée quelconque à deux tranchants, pénétrante jusqu'à partager âme et esprit, jointures et moelles; elle juge les sentiments et les pensées du cœur.",
      text_pdv: "En effet, la parole de Dieu est vivante et efficace. Elle est plus tranchante qu'aucune épée à double tranchant. Elle pénètre jusqu'au plus profond de l'être, jusqu'à séparer l'âme et l'esprit, les jointures et la moelle. Elle juge les désirs et les pensées du cœur humain.",
      clues: [
        "Nouveau Testament, épître aux Hébreux.",
        "Compare la Parole de Dieu à un glaive chirurgical à double tranchant sondant les intentions du cœur.",
        "Hébreux chapitre 4, verset 12."
      ],
      context: "L'Écriture n'est pas une lettre morte : elle agit avec une puissance vivante qui sonde, éclaire et guérit l'être intérieur."
    },
    {
      id: "1jn-1-9",
      book: "1 Jean",
      chapter: 1,
      verse: 9,
      ref: "1 Jean 1:9",
      theme: "Amour & Grâce",
      text_lsg: "Si nous confessons nos péchés, il est fidèle et juste pour nous les pardonner, et pour nous purifier de toute iniquité.",
      text_pdv: "Mais si nous reconnaissons nos péchés, nous pouvons avoir confiance en Dieu, car il est juste: il pardonnera nos péchés et nous purifiera de tout mal.",
      clues: [
        "Nouveau Testament, première épître de l'apôtre Jean.",
        "L'assurance du pardon complet et de la purification fondés sur la fidélité et la justice de Dieu.",
        "1 Jean chapitre 1, verset 9."
      ],
      context: "La confession sincère dans la lumière ouvre immédiatement la voie au pardon restaurateur de Dieu."
    }
  ];

  // ==========================================================================
  // 2. État Global de l'Application & Répétition Espacée (SRS Leitner)
  // ==========================================================================
  const SRS_LEVELS = [
    { box: 0, label: 'Nouveau', days: 0 },
    { box: 1, label: 'Apprentissage', days: 1 },
    { box: 2, label: 'Ancrage', days: 3 },
    { box: 3, label: 'Consolidé', days: 7 },
    { box: 4, label: 'Maîtrisé', days: 14 },
    { box: 5, label: 'Gravé', days: 30 }
  ];

  const STEP_ORDER = ['open', 'cloze', 'first-letters', 'blank'];

  function readCustomVerses() {
    try {
      const saved = JSON.parse(localStorage.getItem('verbum_custom_verses') || '[]');
      if (!Array.isArray(saved)) return [];
      return saved.filter(verse => verse && typeof verse.id === 'string' && verse.id.startsWith('custom-') &&
        typeof verse.ref === 'string' && typeof verse.text_lsg === 'string' && verse.ref && verse.text_lsg);
    } catch (error) {
      return [];
    }
  }

  function readFavorites() {
    try {
      const saved = JSON.parse(localStorage.getItem('verbum_favorites') || '[]');
      return Array.isArray(saved) ? saved : [];
    } catch (e) {
      return [];
    }
  }

  function saveFavorites(favs) {
    try {
      localStorage.setItem('verbum_favorites', JSON.stringify(favs));
    } catch (e) {
      // ignore
    }
  }

  function readCustomLists() {
    try {
      const saved = JSON.parse(localStorage.getItem('verbum_custom_lists') || '[]');
      return Array.isArray(saved) ? saved.filter(l => typeof l === 'string' && l.trim()) : [];
    } catch (e) {
      return [];
    }
  }

  function saveCustomLists(lists) {
    try {
      localStorage.setItem('verbum_custom_lists', JSON.stringify(lists));
    } catch (e) {
      // ignore
    }
  }

  const state = {
    currentVerse: BIBLE_VERSES[0],
    currentVersion: 'lsg',
    currentAssist: 'open', // 'open' | 'cloze' | 'first-letters' | 'blank'
    clozeRatio: 0.5,       // 0.3 | 0.5 | 0.75
    firstLetterMode: 'hint', // 'hint' | 'interactive'
    segmentMode: false,
    currentSegmentIndex: -1, // -1 = tout le verset, 0..N = segment
    customVerses: readCustomVerses(),
    customLists: readCustomLists(),
    favorites: readFavorites(),
    activeDeck: 'all', // 'all' | 'custom' | 'due' | 'favorites' | 'list:<name>'
    selectedMySetList: 'all',
    reviewMode: false,
    biblioFilter: 'all', // 'all' | 'due' | 'learning' | 'mastered' | 'favorites' | 'custom'

    // Flashcards 3D State (Quizlet Mode)
    fcPool: [],
    fcIndex: 0,
    fcFlipped: false,
    fcFrontIsRef: true,
    fcKnownIds: [],
    fcReviewIds: [],

    // Interactive Initial-Letter Trainer State
    initialCursor: 0,
    initialTokens: [],
    initialMistakeIdx: -1,

    // Detective Mode State
    detectiveVerse: null,
    detectiveCluesUnlocked: 0,
    detectiveSolved: false,

    // Flash Quiz State
    quizIndex: 0,
    quizScore: 0,
    quizStreak: 0,
    quizTotalQuestions: 10,
    quizSessionPool: [],
    quizAnswerLocked: false,

    // Audio, Voice Dictation & Theme (Nocturne default, synced with bm_theme)
    theme: localStorage.getItem('bm_theme') || localStorage.getItem('vb_theme') || 'dark',
    audioPlaying: false,
    audioLoop: false,
    audioLoopCount: 0,
    audioLoopTimer: null,
    audioRate: 0.95,
    voiceRecording: false,
    speechRecognizer: null,
    practiceRecorded: false
  };

  function getAllVerses() {
    return [...BIBLE_VERSES, ...state.customVerses];
  }

  function getAllPersonalListNames() {
    const fromVerses = state.customVerses
      .map(v => (v.listName || v.theme || '').trim())
      .filter(Boolean);
    return Array.from(new Set([...state.customLists, ...fromVerses]));
  }

  function getDeckVersesByKey(deckKey = state.activeDeck) {
    const all = getAllVerses();
    if (deckKey === 'custom') {
      return state.customVerses.length > 0 ? [...state.customVerses] : all;
    }
    if (deckKey === 'due') {
      const due = getDueVerses();
      return due.length > 0 ? due : all;
    }
    if (deckKey === 'favorites') {
      const favs = all.filter(v => state.favorites.includes(v.id));
      return favs.length > 0 ? favs : all;
    }
    if (typeof deckKey === 'string' && deckKey.startsWith('list:')) {
      const listName = deckKey.slice(5);
      const listVerses = state.customVerses.filter(v => (v.listName || v.theme) === listName);
      return listVerses.length > 0 ? listVerses : (state.customVerses.length > 0 ? state.customVerses : all);
    }
    return all;
  }

  function getTodayISO() {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  }

  function addDaysISO(dateISO, days) {
    const d = new Date(`${dateISO}T00:00:00`);
    d.setDate(d.getDate() + days);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  // LocalStorage stats
  function getStats() {
    try {
      const s = localStorage.getItem('verbum_stats');
      return s ? JSON.parse(s) : {
        practicedVerses: {},
        totalAttempts: 0,
        totalAccuracySum: 0,
        blankAttempts: 0,
        blankAccuracySum: 0,
        streak: 0,
        bestStreak: 0,
        lastPracticeDate: null
      };
    } catch (e) {
      return { practicedVerses: {}, totalAttempts: 0, totalAccuracySum: 0, blankAttempts: 0, blankAccuracySum: 0, streak: 0, bestStreak: 0, lastPracticeDate: null };
    }
  }

  function saveStats(stats) {
    try {
      localStorage.setItem('verbum_stats', JSON.stringify(stats));
    } catch (e) {
      console.warn("Impossible d'enregistrer les stats dans localStorage", e);
    }
  }

  function isVerseDue(verseId, statsObj) {
    const stats = statsObj || getStats();
    const rec = stats.practicedVerses?.[verseId];
    if (!rec || !rec.count) return false;
    const today = getTodayISO();
    const box = rec.srsBox || 0;
    if (box === 0) return true; // commencé mais pas encore validé sans aide
    if (rec.nextReview && rec.nextReview <= today) return true;
    if ((rec.bestBlankAccuracy ?? rec.bestAccuracy ?? 0) < 90) return true;
    return false;
  }

  function getDueVerses(statsObj) {
    const stats = statsObj || getStats();
    return getAllVerses().filter(v => isVerseDue(v.id, stats));
  }

  // ==========================================================================
  // 3. Outils de Traitement de Texte & Algorithme Diff NLP
  // ==========================================================================

  /**
   * Nettoie et normalise une chaîne de caractères pour une comparaison souple.
   */
  function normalizeWord(w) {
    if (!w) return "";
    return w
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "") // Supprime accents
      .replace(/[^a-z0-9]/g, ""); // Ne garde que lettres et chiffres
  }

  /**
   * Découpe un texte en jetons (tokens) préservant la ponctuation pour l'affichage.
   */
  function tokenize(text) {
    if (!text) return [];
    // Découpe par espaces et apostrophes
    const rawTokens = text.trim().split(/\s+/);
    return rawTokens.map(raw => {
      // Sépare ponctuation début/fin
      const match = raw.match(/^([«"'({\[]*)(.*?)([.,!?:;»"')}\]]*)$/);
      const prefix = match ? match[1] : "";
      const core = match ? match[2] : raw;
      const suffix = match ? match[3] : "";
      return {
        raw,
        prefix,
        core,
        suffix,
        norm: normalizeWord(core)
      };
    });
  }

  /**
   * Distance de Levenshtein entre deux mots normalisés
   */
  function levenshtein(a, b) {
    if (a === b) return 0;
    if (!a.length) return b.length;
    if (!b.length) return a.length;

    const row = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) {
      let prev = i;
      for (let j = 1; j <= b.length; j++) {
        let val;
        if (a[i - 1] === b[j - 1]) {
          val = row[j - 1];
        } else {
          val = Math.min(row[j - 1] + 1, prev + 1, row[j] + 1);
        }
        row[j - 1] = prev;
        prev = val;
      }
      row[b.length] = prev;
    }
    return row[b.length];
  }

  /**
   * Algorithme d'alignement mot-à-mot inspiré de Needleman-Wunsch / LCS
   */
  function alignWords(canonicalTokens, userTokens) {
    const n = canonicalTokens.length;
    const m = userTokens.length;

    // Matrice de coût
    const dp = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));

    for (let i = 0; i <= n; i++) dp[i][0] = i * 2;
    for (let j = 0; j <= m; j++) dp[0][j] = j * 2;

    for (let i = 1; i <= n; i++) {
      for (let j = 1; j <= m; j++) {
        const can = canonicalTokens[i - 1];
        const usr = userTokens[j - 1];

        let matchCost = 2; // divergence par défaut
        if (can.norm === usr.norm && can.core === usr.core) {
          matchCost = 0; // exact
        } else if (can.norm === usr.norm) {
          matchCost = 0.5; // juste accent ou casse
        } else {
          const dist = levenshtein(can.norm, usr.norm);
          if (dist === 1 && can.norm.length >= 3) {
            matchCost = 1.0; // petite coquille
          } else if (dist <= 2 && can.norm.length >= 6) {
            matchCost = 1.2;
          }
        }

        dp[i][j] = Math.min(
          dp[i - 1][j - 1] + matchCost, // substitution/match
          dp[i - 1][j] + 2,             // suppression (mot manquant)
          dp[i][j - 1] + 2              // insertion (mot superflu)
        );
      }
    }

    // Backtrack pour reconstruire l'alignement
    let i = n, j = m;
    const userDiff = [];
    const canonDiff = [];
    let exactCount = 0;
    let typoCount = 0;
    let errorCount = 0;

    while (i > 0 || j > 0) {
      if (i > 0 && j > 0) {
        const can = canonicalTokens[i - 1];
        const usr = userTokens[j - 1];
        const dist = levenshtein(can.norm, usr.norm);

        // Correspondance parfaite ou mineure
        if (can.norm === usr.norm || (dist <= 2 && can.norm.length >= 4)) {
          let status = 'exact';
          if (can.core !== usr.core || dist > 0) {
            status = 'typo';
            typoCount++;
          } else {
            exactCount++;
          }

          userDiff.unshift({ word: usr.raw, status, expected: can.raw });
          canonDiff.unshift({ word: can.raw, status: 'canonical' });
          i--;
          j--;
          continue;
        }
      }

      // Mot manquant ou superflu
      if (i > 0 && (j === 0 || dp[i - 1][j] <= dp[i][j - 1])) {
        // Mot manquant dans la saisie de l'utilisateur
        const can = canonicalTokens[i - 1];
        canonDiff.unshift({ word: can.raw, status: 'missing-highlight' });
        errorCount++;
        i--;
      } else if (j > 0) {
        // Mot superflu inséré par l'utilisateur
        const usr = userTokens[j - 1];
        userDiff.unshift({ word: usr.raw, status: 'wrong' });
        errorCount++;
        j--;
      }
    }

    const accuracy = n > 0
      ? Math.max(0, Math.round(((exactCount * 1.0 + typoCount * 0.7) / n) * 100))
      : 0;

    return {
      accuracy,
      exactCount,
      typoCount,
      errorCount,
      userDiff,
      canonDiff
    };
  }

  // ==========================================================================
  // Modale & Notifications Personnalisées Verbum
  // ==========================================================================
  function showVerbumAlert(message, title = "Verbum", icon = "i") {
    const dialog = document.getElementById('vb-custom-dialog');
    if (!dialog || typeof dialog.showModal !== 'function') {
      showVerbumToast(message, 'warning');
      return;
    }
    const titleEl = document.getElementById('vb-dialog-title');
    const msgEl = document.getElementById('vb-dialog-message');
    const iconEl = document.getElementById('vb-dialog-icon');
    const closeBtn = document.getElementById('close-vb-dialog');
    const okBtn = document.getElementById('ok-vb-dialog');

    if (titleEl) titleEl.textContent = title;
    if (msgEl) msgEl.textContent = message;
    if (iconEl) iconEl.textContent = icon;

    const cleanup = () => {
      closeBtn?.removeEventListener('click', closeHandler);
      okBtn?.removeEventListener('click', closeHandler);
      dialog.removeEventListener('cancel', closeHandler);
    };

    const closeHandler = () => {
      cleanup();
      dialog.close();
    };

    closeBtn?.addEventListener('click', closeHandler);
    okBtn?.addEventListener('click', closeHandler);
    dialog.addEventListener('cancel', closeHandler);

    dialog.showModal();
  }

  function showVerbumToast(message, type = 'info') {
    const container = document.getElementById('vb-toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `vb-toast ${type}`;
    const icon = type === 'success' ? '✓' : (type === 'warning' ? '!' : 'i');
    toast.innerHTML = `<span aria-hidden="true">${icon}</span> <span>${escapeHtml(message)}</span>`;
    container.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(10px)';
      toast.style.transition = 'all 0.3s ease';
      setTimeout(() => toast.remove(), 300);
    }, 3200);
  }

  // ==========================================================================
  // SÉLECTEURS DÉROULANTS PERSONNALISÉS (Sans popup natif OS)
  // ==========================================================================
  function closeAllCustomSelects() {
    document.querySelectorAll('.vb-custom-select.is-open').forEach(sel => {
      sel.classList.remove('is-open');
      const trigger = sel.querySelector('.vb-custom-trigger');
      if (trigger) trigger.setAttribute('aria-expanded', 'false');
      const dropdown = sel.querySelector('.vb-custom-dropdown');
      if (dropdown) dropdown.hidden = true;
    });
  }

  function setCustomSelectValue(wrapperId, val) {
    const wrapper = document.getElementById(wrapperId);
    if (!wrapper) return;
    const valueEl = wrapper.querySelector('.vb-custom-value');
    const dropdown = wrapper.querySelector('.vb-custom-dropdown');
    const hiddenSelect = wrapper.querySelector('select');
    if (hiddenSelect) hiddenSelect.value = val;

    if (dropdown) {
      const options = dropdown.querySelectorAll('.vb-custom-option');
      options.forEach(opt => {
        const matches = opt.getAttribute('data-value') === val;
        opt.classList.toggle('is-selected', matches);
        opt.setAttribute('aria-selected', matches ? 'true' : 'false');
        if (matches && valueEl) {
          const labelSpan = opt.querySelector('span:first-child');
          valueEl.textContent = labelSpan ? labelSpan.textContent.trim() : opt.textContent.trim();
        }
      });
    }
  }

  function setupCustomSelect({ wrapperId, triggerId, valueId, dropdownId, hiddenSelectId, onChange }) {
    const wrapper = document.getElementById(wrapperId);
    const trigger = document.getElementById(triggerId);
    const valueEl = document.getElementById(valueId);
    const dropdown = document.getElementById(dropdownId);
    const hiddenSelect = document.getElementById(hiddenSelectId);

    if (!wrapper || !trigger || !dropdown) return;

    // Clic sur le déclencheur
    trigger.addEventListener('click', (e) => {
      e.stopPropagation();
      const isOpen = wrapper.classList.contains('is-open');
      closeAllCustomSelects();
      if (!isOpen) {
        wrapper.classList.add('is-open');
        trigger.setAttribute('aria-expanded', 'true');
        dropdown.hidden = false;
        const selected = dropdown.querySelector('.vb-custom-option.is-selected');
        if (selected) {
          selected.scrollIntoView({ block: 'nearest' });
        }
      }
    });

    // Clic sur une option
    dropdown.addEventListener('click', (e) => {
      const opt = e.target.closest('.vb-custom-option');
      if (!opt) return;
      e.stopPropagation();

      const val = opt.getAttribute('data-value');
      const labelSpan = opt.querySelector('span:first-child');
      const label = labelSpan ? labelSpan.textContent.trim() : opt.textContent.trim();

      if (valueEl) valueEl.textContent = label;

      dropdown.querySelectorAll('.vb-custom-option').forEach(o => {
        o.classList.remove('is-selected');
        o.setAttribute('aria-selected', 'false');
      });
      opt.classList.add('is-selected');
      opt.setAttribute('aria-selected', 'true');

      wrapper.classList.remove('is-open');
      trigger.setAttribute('aria-expanded', 'false');
      dropdown.hidden = true;
      trigger.focus();

      if (hiddenSelect) {
        hiddenSelect.value = val;
        hiddenSelect.dispatchEvent(new Event('change', { bubbles: true }));
      }
      if (typeof onChange === 'function') {
        onChange(val);
      }
    });

    // Accessibilité clavier dans le menu déroulant
    dropdown.addEventListener('keydown', (e) => {
      const options = Array.from(dropdown.querySelectorAll('.vb-custom-option'));
      const activeIdx = options.indexOf(document.activeElement);
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        const next = options[activeIdx + 1] || options[0];
        if (next) next.focus();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        const prev = options[activeIdx - 1] || options[options.length - 1];
        if (prev) prev.focus();
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        if (document.activeElement && document.activeElement.classList.contains('vb-custom-option')) {
          document.activeElement.click();
        }
      } else if (e.key === 'Escape') {
        wrapper.classList.remove('is-open');
        trigger.setAttribute('aria-expanded', 'false');
        dropdown.hidden = true;
        trigger.focus();
      }
    });
  }

  function setupDetectiveAutocomplete() {
    const bookInput = document.getElementById('detective-book-input');
    const dropdown = document.getElementById('detective-book-dropdown');
    if (!bookInput || !dropdown) return;

    const books = BIBLE_BOOKS;

    function renderAutocomplete(query) {
      const q = normalizeWord(query || '');
      const filtered = q ? books.filter(b => normalizeWord(b).includes(q)) : books;

      if (filtered.length === 0) {
        dropdown.innerHTML = '<div class="vb-autocomplete-option" style="opacity:0.6; pointer-events:none;">Aucun livre correspondant</div>';
      } else {
        dropdown.innerHTML = filtered.map(b => `
          <div class="vb-autocomplete-option" role="option" data-value="${escapeHtml(b)}" tabindex="0">${escapeHtml(b)}</div>
        `).join('');
      }
      dropdown.hidden = false;
    }

    bookInput.addEventListener('focus', () => {
      renderAutocomplete(bookInput.value);
    });

    bookInput.addEventListener('input', () => {
      renderAutocomplete(bookInput.value);
    });

    dropdown.addEventListener('click', (e) => {
      const opt = e.target.closest('.vb-autocomplete-option');
      if (!opt || opt.hasAttribute('style')) return;
      const val = opt.getAttribute('data-value');
      if (val) {
        bookInput.value = val;
        dropdown.hidden = true;
        const chapInput = document.getElementById('detective-chapter-input');
        if (chapInput) chapInput.focus();
      }
    });

    bookInput.addEventListener('keydown', (e) => {
      if (dropdown.hidden) return;
      const options = Array.from(dropdown.querySelectorAll('.vb-autocomplete-option[data-value]'));
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (options.length > 0) options[0].focus();
      } else if (e.key === 'Escape') {
        dropdown.hidden = true;
      }
    });

    dropdown.addEventListener('keydown', (e) => {
      const options = Array.from(dropdown.querySelectorAll('.vb-autocomplete-option[data-value]'));
      const idx = options.indexOf(document.activeElement);
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        const next = options[idx + 1] || options[0];
        if (next) next.focus();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        const prev = options[idx - 1] || options[options.length - 1];
        if (prev) prev.focus();
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (document.activeElement) document.activeElement.click();
      } else if (e.key === 'Escape') {
        dropdown.hidden = true;
        bookInput.focus();
      }
    });
  }

  function init() {
    initTheme();
    populateFilters();
    setupDetectiveAutocomplete();
    renderStatsRibbon();
    renderGlobalDeckBar();
    setupEventListeners();
    setupKeyboardNavigation();

    // Charge premier verset
    loadVerse(BIBLE_VERSES[0]);

    // Initialise Cartes Flash, Mes Listes, Détective et Flash Quiz
    initFlashcards();
    renderMySetsPanel();
    initDetective();
    initQuiz();
    renderBiblioDirectory();
  }

  function initTheme() {
    const isDark = state.theme === 'dark';
    document.body.classList.toggle('dark', isDark);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', isDark ? '#080c12' : '#f8f9fb');
    const icon = document.getElementById('theme-icon');
    if (icon) {
      icon.innerHTML = isDark
        ? '<svg viewBox="0 0 24 24" focusable="false"><circle cx="12" cy="12" r="4"></circle><path d="M12 2.5v2m0 15v2M5.28 5.28l1.42 1.42m10.6 10.6 1.42 1.42M2.5 12h2m15 0h2M5.28 18.72l1.42-1.42m10.6-10.6 1.42-1.42"></path></svg>'
        : '<svg viewBox="0 0 24 24" focusable="false"><path d="M20.5 15.4A8.5 8.5 0 0 1 8.6 3.5 8.7 8.7 0 1 0 20.5 15.4Z"></path></svg>';
    }
    const themeBtn = document.getElementById('theme-toggle');
    themeBtn?.setAttribute('aria-label', isDark ? 'Passer au thème clair' : 'Passer au thème sombre');
  }

  function toggleTheme() {
    state.theme = state.theme === 'dark' ? 'light' : 'dark';
    try {
      localStorage.setItem('bm_theme', state.theme);
      localStorage.setItem('vb_theme', state.theme);
    } catch {}
    initTheme();
  }

  function populateFilters() {
    const bookSelect = document.getElementById('graver-book-select');
    const themeSelect = document.getElementById('graver-theme-select');
    const bookDropdown = document.getElementById('book-select-dropdown');
    const themeDropdown = document.getElementById('theme-select-dropdown');

    if (!bookSelect || !themeSelect) return;

    const allVerses = getAllVerses();
    const currentBookVal = bookSelect.value || 'all';
    const currentThemeVal = themeSelect.value || 'all';

    // Tous les livres du canon, avec le nombre de passages intégrés
    const books = BIBLE_BOOKS;
    bookSelect.innerHTML = '<option value="all">Tous les livres</option>';
    books.forEach(b => {
      const count = allVerses.filter(v => v.book === b).length;
      const opt = document.createElement('option');
      opt.value = b;
      opt.textContent = `${b} (${count})`;
      bookSelect.appendChild(opt);
    });
    bookSelect.value = currentBookVal;

    if (bookDropdown) {
      bookDropdown.innerHTML = `
        <div class="vb-custom-option ${currentBookVal === 'all' ? 'is-selected' : ''}" role="option" data-value="all" aria-selected="${currentBookVal === 'all'}" tabindex="0">
          <span>Tous les livres</span>
          <span class="vb-opt-check" aria-hidden="true">✓</span>
        </div>
      ` + books.map(b => {
        const count = allVerses.filter(v => v.book === b).length;
        const availability = count === 0 ? 'Aucun passage intégré' : `${count} passage${count > 1 ? 's' : ''}`;
        const isSel = currentBookVal === b;
        return `
        <div class="vb-custom-option ${isSel ? 'is-selected' : ''}" role="option" data-value="${escapeHtml(b)}" aria-selected="${isSel}" tabindex="0">
          <span>${escapeHtml(b)}</span>
          <span class="vb-book-availability">${availability}</span>
          <span class="vb-opt-check" aria-hidden="true">✓</span>
        </div>
      `;
      }).join('');
    }

    // Thèmes uniques
    const themes = Array.from(new Set(allVerses.map(v => v.theme))).sort();
    themeSelect.innerHTML = '<option value="all">Toutes les thématiques</option>';
    themes.forEach(t => {
      const opt = document.createElement('option');
      opt.value = t;
      opt.textContent = t;
      themeSelect.appendChild(opt);
    });
    themeSelect.value = currentThemeVal;

    if (themeDropdown) {
      themeDropdown.innerHTML = `
        <div class="vb-custom-option ${currentThemeVal === 'all' ? 'is-selected' : ''}" role="option" data-value="all" aria-selected="${currentThemeVal === 'all'}" tabindex="0">
          <span>Toutes les thématiques</span>
          <span class="vb-opt-check" aria-hidden="true">✓</span>
        </div>
      ` + themes.map(t => {
        const isSel = currentThemeVal === t;
        return `
        <div class="vb-custom-option ${isSel ? 'is-selected' : ''}" role="option" data-value="${escapeHtml(t)}" aria-selected="${isSel}" tabindex="0">
          <span>${escapeHtml(t)}</span>
          <span class="vb-opt-check" aria-hidden="true">✓</span>
        </div>
      `;
      }).join('');
    }

    // Initialisation unique des sélecteurs sur-mesure
    const bookWrap = document.getElementById('custom-book-select');
    if (bookWrap && !bookWrap.dataset.ready) {
      bookWrap.dataset.ready = '1';
      setupCustomSelect({
        wrapperId: 'custom-book-select',
        triggerId: 'book-select-trigger',
        valueId: 'book-select-value',
        dropdownId: 'book-select-dropdown',
        hiddenSelectId: 'graver-book-select'
      });
      setupCustomSelect({
        wrapperId: 'custom-theme-select',
        triggerId: 'theme-select-trigger',
        valueId: 'theme-select-value',
        dropdownId: 'theme-select-dropdown',
        hiddenSelectId: 'graver-theme-select'
      });
      setupCustomSelect({
        wrapperId: 'custom-version-select',
        triggerId: 'version-select-trigger',
        valueId: 'version-select-value',
        dropdownId: 'version-select-dropdown',
        hiddenSelectId: 'graver-version-select'
      });
    }
  }

  function renderStatsRibbon() {
    const stats = getStats();
    const countEl = document.getElementById('ribbon-count');
    const accEl = document.getElementById('ribbon-accuracy');
    const dueEl = document.getElementById('ribbon-due');
    const dueWrap = document.getElementById('ribbon-due-wrap');
    const dueBtn = document.getElementById('graver-due-btn');
    const dueBadge = document.getElementById('due-count-badge');
    const streakEl = document.getElementById('ribbon-streak');

    const practicedEntries = Object.values(stats.practicedVerses || {});
    const practicedCount = practicedEntries.filter(r => r && r.count > 0).length;
    const masteredCount = practicedEntries.filter(r => r && (r.srsBox || 0) >= 3).length;
    const dueVerses = getDueVerses(stats);
    const dueCount = dueVerses.length;

    const avgAcc = stats.totalAttempts > 0
      ? Math.round(stats.totalAccuracySum / stats.totalAttempts)
      : 0;
    const blankAvgAcc = (stats.blankAttempts || 0) > 0
      ? Math.round((stats.blankAccuracySum || 0) / stats.blankAttempts)
      : avgAcc;

    if (countEl) countEl.textContent = practicedCount;
    if (accEl) accEl.textContent = `${avgAcc}%`;
    if (dueEl) dueEl.textContent = dueCount;
    if (dueWrap) dueWrap.classList.toggle('has-due', dueCount > 0);
    if (dueBadge) dueBadge.textContent = dueCount;
    if (dueBtn) dueBtn.classList.toggle('has-due', dueCount > 0);
    if (streakEl) streakEl.textContent = `${stats.streak || 0} j`;

    // Met à jour aussi les stats de l'onglet Bibliothèque
    const totalP = document.getElementById('stat-total-practiced');
    const masteredEl = document.getElementById('stat-mastered-count');
    const avgA = document.getElementById('stat-avg-accuracy');
    const bStreak = document.getElementById('stat-best-streak');
    const mLevel = document.getElementById('stat-mastery-level');

    if (totalP) totalP.textContent = practicedCount;
    if (masteredEl) masteredEl.textContent = masteredCount;
    if (avgA) avgA.textContent = `${blankAvgAcc}%`;
    if (bStreak) bStreak.textContent = `${stats.bestStreak || 0} j`;
    if (mLevel) {
      mLevel.textContent = `${stats.quizAttempts || 0}`;
    }
  }

  // ==========================================================================
  // 5. Logique Mode 1 : GRAVER (Parcours Progressif 4 Étapes, Segments & SRS)
  // ==========================================================================
  function getFullVerseText(verse = state.currentVerse) {
    if (!verse) return '';
    return state.currentVersion === 'pdv'
      ? (verse.text_pdv || verse.text_lsg)
      : verse.text_lsg;
  }

  /**
   * Découpe un verset en propositions / respirations logiques pour l'apprentissage par segments
   */
  function splitIntoSegments(fullText) {
    if (!fullText) return [];
    const rawParts = fullText.split(/([.;:!?]+\s+|\s*,\s+)/);
    const clauses = [];
    let current = '';

    for (let i = 0; i < rawParts.length; i++) {
      const part = rawParts[i];
      if (!part) continue;
      current += part;
      const wordCount = current.trim().split(/\s+/).filter(Boolean).length;
      const isStrongBreak = /[.;:!?]\s*$/.test(part);
      const isCommaBreak = /,\s*$/.test(part) && wordCount >= 5;
      if (isStrongBreak || isCommaBreak) {
        clauses.push(current.trim());
        current = '';
      }
    }
    if (current.trim()) {
      if (clauses.length > 0 && current.trim().split(/\s+/).length < 4) {
        clauses[clauses.length - 1] += ' ' + current.trim();
      } else {
        clauses.push(current.trim());
      }
    }
    return clauses.length > 1 ? clauses : [fullText.trim()];
  }

  function getCanonicalText() {
    const fullText = getFullVerseText();
    if (!state.segmentMode || state.currentSegmentIndex < 0) {
      return fullText;
    }
    const segments = splitIntoSegments(fullText);
    return segments[state.currentSegmentIndex] || fullText;
  }

  function getVerseRecord(verseId = state.currentVerse?.id) {
    const stats = getStats();
    const rec = stats.practicedVerses?.[verseId] || {};
    return {
      count: rec.count || 0,
      bestAccuracy: rec.bestAccuracy || 0,
      blankCount: rec.blankCount || 0,
      bestBlankAccuracy: rec.bestBlankAccuracy || 0,
      srsBox: rec.srsBox || 0,
      nextReview: rec.nextReview || null,
      lastPracticed: rec.lastPracticed || null,
      stepsDone: Object.assign({ open: false, cloze: false, 'first-letters': false, blank: false }, rec.stepsDone || {})
    };
  }

  function updateVerseMetaAndJourneyUI() {
    const verse = state.currentVerse;
    if (!verse) return;

    const deckPool = getDeckVersesByKey(state.activeDeck);
    const deckCounterEl = document.getElementById('graver-deck-counter');
    if (deckCounterEl) {
      const idx = deckPool.findIndex(v => v.id === verse.id);
      const pos = idx >= 0 ? idx + 1 : 1;
      deckCounterEl.textContent = `Verset ${pos} / ${deckPool.length}`;
    }

    const rec = getVerseRecord(verse.id);
    const srsInfo = SRS_LEVELS[rec.srsBox] || SRS_LEVELS[0];

    // Badge SRS
    const srsBadge = document.getElementById('verse-srs-badge');
    if (srsBadge) {
      srsBadge.textContent = `SRS ${rec.srsBox}/5 · ${srsInfo.label}`;
      srsBadge.classList.toggle('srs-high', rec.srsBox >= 3);
      if (rec.nextReview && rec.srsBox > 0) {
        srsBadge.title = `Niveau SRS ${rec.srsBox}/5 (${srsInfo.label}) — Prochaine révision : ${rec.nextReview}`;
      } else {
        srsBadge.title = 'Validez l’Étape 4 (Restitution libre sans aide) pour faire monter le niveau SRS';
      }
    }

    // Bouton Favori
    const favBtn = document.getElementById('verse-fav-btn');
    const isFav = state.favorites.includes(verse.id);
    if (favBtn) {
      favBtn.setAttribute('aria-pressed', String(isFav));
      favBtn.classList.toggle('is-active', isFav);
      favBtn.textContent = isFav ? '★ Favori' : '☆ Favori';
    }

    // Coches des 4 étapes du parcours
    STEP_ORDER.forEach(stepKey => {
      const checkEl = document.getElementById(`step-check-${stepKey}`);
      const pillEl = document.querySelector(`.vb-pill[data-assist="${stepKey}"]`);
      const done = Boolean(rec.stepsDone?.[stepKey]);
      if (checkEl) {
        checkEl.textContent = done ? '✓' : (stepKey === 'blank' ? '★' : '');
      }
      if (pillEl) {
        pillEl.classList.toggle('step-done', done);
      }
    });

    // Bouton et sélecteur de segments
    const fullText = getFullVerseText(verse);
    const segments = splitIntoSegments(fullText);
    const segToggleBtn = document.getElementById('segment-toggle-btn');
    const segGroup = document.getElementById('segment-selector-group');
    const segContainer = document.getElementById('segment-pills-container');

    if (segToggleBtn) {
      segToggleBtn.setAttribute('aria-pressed', String(state.segmentMode));
      segToggleBtn.classList.toggle('is-active', state.segmentMode);
    }

    if (segGroup && segContainer) {
      if (state.segmentMode) {
        segGroup.hidden = false;
        if (state.currentSegmentIndex >= segments.length) {
          state.currentSegmentIndex = 0;
        }
        segContainer.innerHTML = segments.map((_, idx) => `
          <button type="button" class="vb-mini-pill ${state.currentSegmentIndex === idx ? 'active' : ''}" data-seg-idx="${idx}">
            Segment ${idx + 1}/${segments.length}
          </button>
        `).join('') + `
          <button type="button" class="vb-mini-pill ${state.currentSegmentIndex === -1 ? 'active' : ''}" data-seg-idx="-1">
            Verset entier
          </button>
        `;
      } else {
        segGroup.hidden = true;
      }
    }
  }

  function loadVerse(verse) {
    if (!verse) return;
    stopAudioPlayback();
    stopVoiceDictation();

    state.currentVerse = verse;
    state.practiceRecorded = false;
    if (state.segmentMode) {
      state.currentSegmentIndex = 0;
    }

    // Badges
    const refBadge = document.getElementById('verse-ref');
    const themeBadge = document.getElementById('verse-theme-tag');
    const versionBadge = document.getElementById('verse-version-tag');
    const contextEl = document.getElementById('verse-context-text');

    if (refBadge) refBadge.textContent = verse.ref;
    if (themeBadge) themeBadge.textContent = verse.theme;
    if (versionBadge) {
      versionBadge.textContent = state.currentVersion === 'pdv'
        ? 'Parole de Vie'
        : 'Louis Segond 1910';
    }
    if (contextEl) contextEl.textContent = verse.context || "Méditez chaque parole avec attention.";

    updateVerseMetaAndJourneyUI();

    // Affiche le texte selon le niveau d'assistance
    updatePromptDisplay();

    // Réinitialise la zone de frappe et l'analyse
    const textarea = document.getElementById('practice-input');
    if (textarea) {
      textarea.value = "";
      updateCounters();
      if (document.activeElement === textarea) textarea.blur();
    }
    const blankRefInp = document.getElementById('blank-ref-input');
    if (blankRefInp) blankRefInp.value = "";

    const analysisCard = document.getElementById('analysis-card');
    if (analysisCard) analysisCard.hidden = true;
  }

  function setAssistMode(assistKey) {
    if (!STEP_ORDER.includes(assistKey)) return;
    state.currentAssist = assistKey;
    state.practiceRecorded = false;

    const pills = document.querySelectorAll('.vb-assistance-levels .vb-pill');
    pills.forEach(p => {
      const isAct = p.dataset.assist === assistKey;
      p.classList.toggle('active', isAct);
      p.setAttribute('aria-pressed', String(isAct));
    });

    updatePromptDisplay();
  }

  function updatePromptDisplay() {
    const container = document.getElementById('verse-prompt-text');
    if (!container) return;

    const fullText = getCanonicalText();
    container.className = 'vb-prompt-text';

    const ruleNotice = document.getElementById('step-rule-notice');
    const clozeGroup = document.getElementById('cloze-options-group');
    const flGroup = document.getElementById('first-letters-options-group');
    const initialTrainerBar = document.getElementById('initial-trainer-bar');
    const blankRefWrap = document.getElementById('blank-ref-verify-wrap');
    const refBadge = document.getElementById('verse-ref');

    if (clozeGroup) clozeGroup.hidden = state.currentAssist !== 'cloze';
    if (flGroup) flGroup.hidden = state.currentAssist !== 'first-letters';
    if (initialTrainerBar) {
      initialTrainerBar.hidden = !(state.currentAssist === 'first-letters' && state.firstLetterMode === 'interactive');
    }
    if (blankRefWrap) {
      blankRefWrap.hidden = state.currentAssist !== 'blank';
    }
    if (refBadge) {
      refBadge.textContent = state.currentVerse.ref;
    }

    if (state.currentAssist === 'open') {
      if (ruleNotice) {
        ruleNotice.innerHTML = '<strong>Étape 1/4 · Imprégnation (Préparatoire) :</strong> Lis, écoute en boucle et recopie attentivement le verset pour l’ancrer. <em>(Seule l’étape 4 sans aide fait monter le niveau SRS)</em>';
      }
      container.textContent = `« ${fullText} »`;
    } else if (state.currentAssist === 'cloze') {
      if (ruleNotice) {
        ruleNotice.innerHTML = '<strong>Étape 2/4 · Texte à trous (Préparatoire) :</strong> Restitue le verset avec une partie des mots masqués. <em>(Valide à ≥ 90 % pour passer aux initiales)</em>';
      }
      const tokens = fullText.split(/\s+/);
      const stopwords = new Set(['le','la','les','de','du','des','un','une','et','en','à','au','aux','dans','par','pour','sur','qui','que','ne','pas','se','ce','est','son','sa','ses','mon','ma','mes','ton','ta','tes']);
      const candidates = [];
      tokens.forEach((tok, idx) => {
        const norm = normalizeWord(tok);
        if (norm.length >= 3 && !stopwords.has(norm)) {
          candidates.push(idx);
        } else if (norm.length >= 2 && state.clozeRatio >= 0.75) {
          candidates.push(idx);
        }
      });

      const targetMaskCount = Math.max(1, Math.round(tokens.length * state.clozeRatio));
      const maskedIndices = new Set();
      const step = Math.max(1, Math.floor(candidates.length / targetMaskCount));
      for (let i = 0; i < candidates.length && maskedIndices.size < targetMaskCount; i += step) {
        maskedIndices.add(candidates[i]);
      }
      // Complète si besoin
      for (let i = 0; i < candidates.length && maskedIndices.size < targetMaskCount; i++) {
        maskedIndices.add(candidates[i]);
      }

      const transformed = tokens.map((tok, idx) => {
        if (maskedIndices.has(idx)) {
          return `<span class="cloze-hole" title="Cliquez pour dévoiler ce mot" role="button" tabindex="0">${escapeHtml(tok)}</span>`;
        }
        return escapeHtml(tok);
      }).join(' ');
      container.innerHTML = `« ${transformed} »`;
    } else if (state.currentAssist === 'first-letters') {
      if (ruleNotice) {
        ruleNotice.innerHTML = '<strong>Étape 3/4 · Premières lettres (Préparatoire) :</strong> Appuie-toi uniquement sur l’initiale de chaque mot ou utilise la frappe rapide des initiales.';
      }
      if (state.firstLetterMode === 'interactive') {
        initInteractiveInitialTrainer(fullText);
      } else {
        const tokens = fullText.split(/\s+/);
        const transformed = tokens.map(tok => {
          const firstLetter = tok.replace(/[^a-zA-ZÀ-ÿ0-9]/g, "").charAt(0);
          if (!firstLetter) return escapeHtml(tok);
          return `<span class="first-letter-hint">${escapeHtml(firstLetter)}</span><span class="first-letter-dots">...</span>`;
        }).join(' ');
        container.innerHTML = `« ${transformed} »`;
      }
    } else if (state.currentAssist === 'blank') {
      if (ruleNotice) {
        ruleNotice.innerHTML = '<strong>Étape 4/4 · Restitution libre (Validation SRS) :</strong> Récite ou écris le verset intégralement sans aide (≥ 95 %) pour augmenter ton niveau de maîtrise SRS.';
      }
      container.classList.add('mode-blank');
      container.innerHTML = '<em>Verset masqué — restitution libre sans aide (Validation SRS)</em>';
    }
  }

  // ==========================================================================
  // Mode Interactif : Frappe Rapide des Initiales (Étape 3)
  // ==========================================================================
  function initInteractiveInitialTrainer(fullText) {
    state.initialTokens = tokenize(fullText);
    state.initialCursor = 0;
    state.initialMistakeIdx = -1;
    renderInteractiveInitialPrompt();

    const inp = document.getElementById('initial-hidden-input');
    if (inp) {
      inp.value = '';
    }
  }

  function renderInteractiveInitialPrompt() {
    const container = document.getElementById('verse-prompt-text');
    const progEl = document.getElementById('initial-progress-count');
    if (!container) return;

    const total = state.initialTokens.length;
    // Avance automatiquement sur les jetons sans lettre alphanumérique
    while (state.initialCursor < total && !state.initialTokens[state.initialCursor].norm) {
      state.initialCursor++;
    }

    if (progEl) {
      progEl.textContent = `${state.initialCursor} / ${total}`;
    }

    const htmlTokens = state.initialTokens.map((tok, idx) => {
      if (idx < state.initialCursor) {
        return `<span class="fl-word-token revealed">${escapeHtml(tok.raw)}</span>`;
      }
      const firstChar = tok.core.replace(/[^a-zA-ZÀ-ÿ0-9]/g, '').charAt(0) || tok.raw.charAt(0);
      const dots = '·'.repeat(Math.max(2, Math.min(6, tok.norm.length - 1)));
      if (idx === state.initialCursor) {
        const cls = state.initialMistakeIdx === idx ? 'fl-word-token current mistake' : 'fl-word-token current';
        return `<span class="${cls}">${escapeHtml(tok.prefix)}${escapeHtml(firstChar)}<span class="first-letter-dots">${dots}</span>${escapeHtml(tok.suffix)}</span>`;
      }
      return `<span class="fl-word-token pending">${escapeHtml(tok.prefix)}<span class="first-letter-dots">${'·'.repeat(Math.max(2, Math.min(5, tok.norm.length)))}</span>${escapeHtml(tok.suffix)}</span>`;
    }).join(' ');

    container.innerHTML = `« ${htmlTokens} »`;
  }

  function handleInitialLetterKey(charTyped) {
    if (state.currentAssist !== 'first-letters' || state.firstLetterMode !== 'interactive') return;
    const total = state.initialTokens.length;
    if (state.initialCursor >= total) return;

    const normTyped = normalizeWord(charTyped).charAt(0);
    if (!normTyped) return;

    const targetToken = state.initialTokens[state.initialCursor];
    const expectedChar = (targetToken.norm || '').charAt(0);

    if (normTyped === expectedChar) {
      state.initialMistakeIdx = -1;
      state.initialCursor++;
      while (state.initialCursor < total && !state.initialTokens[state.initialCursor].norm) {
        state.initialCursor++;
      }
      renderInteractiveInitialPrompt();

      if (state.initialCursor >= total) {
        playAudioChime(true);
        // Remplit aussi la zone de saisie et marque l'étape 3 comme validée
        const textarea = document.getElementById('practice-input');
        if (textarea) {
          textarea.value = getCanonicalText();
          updateCounters();
        }
        recordPracticeSession(100, { fromInitialTrainer: true });
        showVerbumToast("Bravo ! Toutes les initiales ont été restituées. Passez à l'Étape 4 (Restitution libre) pour valider le SRS !", "success");
      }
    } else {
      state.initialMistakeIdx = state.initialCursor;
      playAudioChime(false);
      renderInteractiveInitialPrompt();
    }
  }

  function updateCounters() {
    const input = document.getElementById('practice-input');
    const charEl = document.getElementById('char-count');
    const wordEl = document.getElementById('word-count');
    if (!input || !charEl || !wordEl) return;

    const val = input.value;
    charEl.textContent = val.length;
    const words = val.trim() ? val.trim().split(/\s+/).length : 0;
    wordEl.textContent = words;
  }

  function analyzeTyping() {
    stopVoiceDictation();
    const input = document.getElementById('practice-input');
    if (!input) return;
    const userText = input.value.trim();

    if (!userText) {
      showVerbumAlert("Saisis ou dicte ta restitution avant de lancer l’analyse.", "Restitution incomplète");
      input.focus();
      return;
    }

    const canonicalText = getCanonicalText();
    const canTokens = tokenize(canonicalText);
    const usrTokens = tokenize(userText);

    const result = alignWords(canTokens, usrTokens);

    // Affiche la carte d'analyse
    const analysisCard = document.getElementById('analysis-card');
    if (!analysisCard) return;
    analysisCard.hidden = false;

    // Score & verdict
    const percentEl = document.getElementById('score-percent');
    const verdictEl = document.getElementById('score-verdict');
    const summaryEl = document.getElementById('score-summary');
    const circleEl = document.getElementById('score-circle');

    if (percentEl) percentEl.textContent = `${result.accuracy}%`;

    if (result.accuracy === 100) {
      verdictEl.textContent = "Restitution exacte";
      summaryEl.textContent = "Chaque mot correspond fidèlement au texte de référence.";
      if (circleEl) circleEl.style.borderColor = "#3ca330";
    } else if (result.accuracy >= 85) {
      verdictEl.textContent = "Très bonne restitution";
      summaryEl.textContent = "Quelques écarts subsistent. Relis les mots signalés, puis essaie de nouveau.";
      if (circleEl) circleEl.style.borderColor = "#b88d3e";
    } else if (result.accuracy >= 65) {
      verdictEl.textContent = "Restitution en cours";
      summaryEl.textContent = "Le passage est reconnaissable. Reprends les mots signalés et recommence.";
      if (circleEl) circleEl.style.borderColor = "#d4930d";
    } else {
      verdictEl.textContent = "À reprendre par étapes";
      summaryEl.textContent = "Utilise le découpage par segments, le texte à trous ou les premières lettres avant la restitution libre.";
      if (circleEl) circleEl.style.borderColor = "#a7422d";
    }

    // Stats badges
    const statExact = document.getElementById('stat-exact-words');
    const statTypos = document.getElementById('stat-typos');
    const statMissing = document.getElementById('stat-missing');

    if (statExact) statExact.textContent = `${result.exactCount} mots exacts`;
    if (statTypos) statTypos.textContent = `${result.typoCount} coquilles`;
    if (statMissing) statMissing.textContent = `${result.errorCount} erreurs/oublis`;

    // Rendu annoté (texte utilisateur + texte canonique avec mots oubliés surlignés)
    const userDiffEl = document.getElementById('diff-user-output');
    const canonDiffEl = document.getElementById('diff-canonical-output');

    if (userDiffEl) {
      userDiffEl.innerHTML = result.userDiff.map(item => {
        const title = item.status === 'exact' ? 'Exact' : (item.status === 'typo' ? `Attendu : ${item.expected}` : 'Mot différent ou superflu');
        return `<span class="diff-token ${item.status}" title="${escapeHtml(title)}">${escapeHtml(item.word)}</span>`;
      }).join(' ');
    }

    if (canonDiffEl) {
      const canonHtml = result.canonDiff.map(item => {
        if (item.status === 'missing-highlight') {
          return `<span class="diff-token missing-highlight" title="Mot oublié dans votre restitution">${escapeHtml(item.word)}</span>`;
        }
        return escapeHtml(item.word);
      }).join(' ');
      canonDiffEl.innerHTML = `« ${canonHtml} »`;
    }

    // Mise à jour SRS et du Parcours progressif
    let srsOutcome = null;
    if (!state.practiceRecorded) {
      srsOutcome = recordPracticeSession(result.accuracy);
      state.practiceRecorded = true;
    }

    renderAnalysisProgressionBanner(result.accuracy, srsOutcome);

    // Scroll doux vers l'analyse
    analysisCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function renderAnalysisProgressionBanner(accuracy, srsOutcome) {
    const bannerEl = document.getElementById('analysis-srs-banner');
    const nextStepBtn = document.getElementById('next-step-btn');
    if (!bannerEl) return;

    const currentStepIdx = STEP_ORDER.indexOf(state.currentAssist);
    const stepLabels = {
      open: 'Étape 1 (Lecture)',
      cloze: 'Étape 2 (Texte à trous)',
      'first-letters': 'Étape 3 (Premières lettres)',
      blank: 'Étape 4 (Restitution libre)'
    };

    bannerEl.className = 'vb-analysis-srs-banner';

    // Vérifie si l'utilisateur a saisi la référence en mode Restitution libre
    const blankRefVal = (document.getElementById('blank-ref-input')?.value || '').trim();
    let refFeedback = '';
    if (state.currentAssist === 'blank' && blankRefVal) {
      const normRefUser = normalizeWord(blankRefVal);
      const normRefTarget = normalizeWord(state.currentVerse.ref);
      const refOk = normRefUser === normRefTarget;
      refFeedback = refOk
        ? ` · <strong>Référence exacte (${escapeHtml(state.currentVerse.ref)}) ✓</strong>`
        : ` · <em>Référence attendue : ${escapeHtml(state.currentVerse.ref)}</em>`;
    }

    if (state.segmentMode && state.currentSegmentIndex >= 0) {
      const segments = splitIntoSegments(getFullVerseText());
      if (accuracy >= 90 && state.currentSegmentIndex < segments.length - 1) {
        bannerEl.innerHTML = `<span><strong>Segment ${state.currentSegmentIndex + 1}/${segments.length} validé !</strong> Passez au segment suivant pour continuer l'assemblage.</span>`;
        if (nextStepBtn) {
          nextStepBtn.hidden = false;
          nextStepBtn.textContent = `Segment ${state.currentSegmentIndex + 2}/${segments.length} ➔`;
          nextStepBtn.onclick = () => {
            state.currentSegmentIndex++;
            updateVerseMetaAndJourneyUI();
            updatePromptDisplay();
            const textarea = document.getElementById('practice-input');
            if (textarea) { textarea.value = ''; updateCounters(); textarea.focus(); }
            document.getElementById('analysis-card').hidden = true;
          };
        }
        return;
      } else if (accuracy >= 90 && state.currentSegmentIndex === segments.length - 1) {
        bannerEl.innerHTML = `<span><strong>Tous les segments ont été pratiqués !</strong> Passez maintenant au verset entier.</span>`;
        if (nextStepBtn) {
          nextStepBtn.hidden = false;
          nextStepBtn.textContent = `Pratiquer le verset entier ➔`;
          nextStepBtn.onclick = () => {
            state.currentSegmentIndex = -1;
            state.segmentMode = false;
            updateVerseMetaAndJourneyUI();
            updatePromptDisplay();
            const textarea = document.getElementById('practice-input');
            if (textarea) { textarea.value = ''; updateCounters(); textarea.focus(); }
            document.getElementById('analysis-card').hidden = true;
          };
        }
        return;
      }
    }

    if (state.currentAssist !== 'blank') {
      // Étapes préparatoires 1 à 3
      const nextAssist = STEP_ORDER[currentStepIdx + 1];
      if (accuracy >= 90 && nextAssist) {
        bannerEl.innerHTML = `<span><strong>✓ ${stepLabels[state.currentAssist]} validée (${accuracy}%) !</strong> Cet exercice préparatoire vous rapproche de la restitution sans aide.</span>`;
        if (nextStepBtn) {
          nextStepBtn.hidden = false;
          nextStepBtn.textContent = `Passer à l'${stepLabels[nextAssist]} ➔`;
          nextStepBtn.onclick = () => {
            setAssistMode(nextAssist);
            const textarea = document.getElementById('practice-input');
            if (textarea) { textarea.value = ''; updateCounters(); textarea.focus(); }
            document.getElementById('analysis-card').hidden = true;
          };
        }
      } else {
        bannerEl.innerHTML = `<span><strong>Entraînement préparatoire (${stepLabels[state.currentAssist]}) :</strong> Atteignez au moins 90 % d'exactitude pour passer à l'étape suivante.</span>`;
        if (nextStepBtn) nextStepBtn.hidden = true;
      }
    } else {
      // Étape 4 : Restitution libre (Validation SRS)
      if ( nextStepBtn ) nextStepBtn.hidden = true;
      if (srsOutcome && srsOutcome.leveledUp) {
        bannerEl.classList.add('srs-leveled-up');
        const info = SRS_LEVELS[srsOutcome.newBox] || SRS_LEVELS[1];
        bannerEl.innerHTML = `<span><strong>★ Maîtrise SRS augmentée : Niveau ${srsOutcome.newBox}/5 (${info.label}) !</strong> Prochaine révision espacée programmée dans ${info.days} jour${info.days > 1 ? 's' : ''} (${srsOutcome.nextReview}).${refFeedback}</span>`;
      } else if (accuracy >= 80) {
        bannerEl.innerHTML = `<span><strong>Consolidation SRS :</strong> Bonne restitution sans aide (${accuracy}%). Atteignez 95 % d'exactitude sans aide pour monter au niveau SRS supérieur.${refFeedback}</span>`;
      } else {
        bannerEl.innerHTML = `<span><strong>Restitution sans aide incomplète (${accuracy}%) :</strong> Reprenez l'Étape 2 (Texte à trous) ou l'Étape 3 (Premières lettres) avant de retenter la validation SRS.${refFeedback}</span>`;
        if (nextStepBtn) {
          nextStepBtn.hidden = false;
          nextStepBtn.textContent = `S'entraîner en Texte à trous ➔`;
          nextStepBtn.onclick = () => {
            setAssistMode('cloze');
            const textarea = document.getElementById('practice-input');
            if (textarea) { textarea.value = ''; updateCounters(); textarea.focus(); }
            document.getElementById('analysis-card').hidden = true;
          };
        }
      }
    }
  }

  function recordPracticeSession(accuracy, opts = {}) {
    const stats = getStats();
    const vid = state.currentVerse.id;
    const today = getTodayISO();

    if (!stats.practicedVerses) stats.practicedVerses = {};
    const prev = getVerseRecord(vid);

    prev.count++;
    prev.bestAccuracy = Math.max(prev.bestAccuracy, accuracy);
    prev.lastPracticed = today;

    const isFullVerse = !state.segmentMode || state.currentSegmentIndex === -1;
    let leveledUp = false;

    if (isFullVerse) {
      if (state.currentAssist !== 'blank' && accuracy >= 90) {
        prev.stepsDone[state.currentAssist] = true;
      }

      // Règle SRS : Seules les restitutions sans aide (blank) sur le verset entier font monter le niveau SRS
      if (state.currentAssist === 'blank' && !opts.fromInitialTrainer) {
        prev.blankCount = (prev.blankCount || 0) + 1;
        prev.bestBlankAccuracy = Math.max(prev.bestBlankAccuracy || 0, accuracy);
        stats.blankAttempts = (stats.blankAttempts || 0) + 1;
        stats.blankAccuracySum = (stats.blankAccuracySum || 0) + accuracy;

        if (accuracy >= 95) {
          prev.stepsDone.blank = true;
          const allPrepDone = prev.stepsDone.open && prev.stepsDone.cloze && prev.stepsDone['first-letters'];
          const increment = (prev.srsBox === 0 && allPrepDone) ? 2 : 1;
          prev.srsBox = Math.min(5, (prev.srsBox || 0) + increment);
          const days = SRS_LEVELS[prev.srsBox]?.days || 1;
          prev.nextReview = addDaysISO(today, days);
          leveledUp = true;
        } else if (accuracy >= 80) {
          prev.srsBox = Math.max(1, prev.srsBox || 1);
          prev.nextReview = addDaysISO(today, 1);
        } else {
          if ((prev.srsBox || 0) > 1) {
            prev.srsBox = prev.srsBox - 1;
          }
          prev.nextReview = today;
        }
      }
    }

    stats.practicedVerses[vid] = prev;
    stats.totalAttempts = (stats.totalAttempts || 0) + 1;
    stats.totalAccuracySum = (stats.totalAccuracySum || 0) + accuracy;

    // Calcul de streak quotidien
    if (stats.lastPracticeDate !== today) {
      const previous = stats.lastPracticeDate ? new Date(`${stats.lastPracticeDate}T00:00:00`) : null;
      const gap = previous ? Math.round((new Date(`${today}T00:00:00`) - previous) / 86400000) : 0;
      stats.streak = gap === 1 ? (stats.streak || 0) + 1 : 1;
      stats.bestStreak = Math.max(stats.bestStreak || 0, stats.streak);
      stats.lastPracticeDate = today;
    }

    saveStats(stats);
    updateVerseMetaAndJourneyUI();
    renderStatsRibbon();
    renderBiblioDirectory(document.getElementById('biblio-search')?.value || '');

    return {
      leveledUp,
      newBox: prev.srsBox,
      nextReview: prev.nextReview
    };
  }

  // ==========================================================================
  // 6. Logique Mode 2 : DÉTECTIVE (Deviner la référence)
  // ==========================================================================
  function initDetective() {
    pickDetectiveVerse();
  }

  function pickDetectiveVerse() {
    const pool = getDeckVersesByKey(state.activeDeck);
    const randIndex = Math.floor(Math.random() * pool.length);
    state.detectiveVerse = pool[randIndex];
    state.detectiveCluesUnlocked = 0;
    state.detectiveSolved = false;

    const quoteEl = document.getElementById('detective-quote');
    const themeEl = document.getElementById('detective-theme-tag');
    const versionEl = document.getElementById('detective-version-tag');
    const cluesList = document.getElementById('detective-clues-list');
    const cluesCount = document.getElementById('clues-left-count');
    const feedback = document.getElementById('detective-feedback');
    const nextBtn = document.getElementById('detective-next-btn');

    if (quoteEl) quoteEl.textContent = `« ${state.detectiveVerse.text_lsg} »`;
    if (themeEl) themeEl.textContent = state.detectiveVerse.theme;
    if (versionEl) versionEl.textContent = 'Louis Segond 1910';
    if (cluesList) cluesList.innerHTML = '';
    const totalClues = (state.detectiveVerse.clues || []).length;
    if (cluesCount) cluesCount.textContent = `${totalClues} restant${totalClues > 1 ? 's' : ''}`;
    if (feedback) feedback.hidden = true;
    if (nextBtn) nextBtn.hidden = true;

    // Reset inputs
    const bookInp = document.getElementById('detective-book-input');
    const chapInp = document.getElementById('detective-chapter-input');
    const versInp = document.getElementById('detective-verse-input');
    const dirInp = document.getElementById('detective-direct-input');

    if (bookInp) bookInp.value = '';
    if (chapInp) chapInp.value = '';
    if (versInp) versInp.value = '';
    if (dirInp) dirInp.value = '';
  }

  function unlockDetectiveClue() {
    if (state.detectiveSolved) return;
    const clues = state.detectiveVerse?.clues || [
      `Livre : ${state.detectiveVerse?.book || 'Biblique'}`,
      `Thématique : ${state.detectiveVerse?.theme || 'Méditation'}`,
      `Référence commençant par ${state.detectiveVerse?.ref?.slice(0, 5) || ''}...`
    ];
    if (state.detectiveCluesUnlocked >= clues.length) {
      showVerbumToast("Tous les indices disponibles ont déjà été révélés !", "info");
      return;
    }

    const clueText = clues[state.detectiveCluesUnlocked];
    state.detectiveCluesUnlocked++;

    const cluesList = document.getElementById('detective-clues-list');
    if (cluesList) {
      const clueItem = document.createElement('div');
      clueItem.className = 'vb-clue-item';
      clueItem.innerHTML = `<strong>Indice ${state.detectiveCluesUnlocked} :</strong> ${escapeHtml(clueText)}`;
      cluesList.appendChild(clueItem);
    }

    const cluesCount = document.getElementById('clues-left-count');
    if (cluesCount) {
      const left = Math.max(0, clues.length - state.detectiveCluesUnlocked);
      cluesCount.textContent = `${left} restant${left > 1 ? 's' : ''}`;
    }
  }

  function validateDetectiveGuess() {
    const target = state.detectiveVerse;
    if (!target) return;
    const directVal = (document.getElementById('detective-direct-input')?.value || '').trim();
    const bookVal = (document.getElementById('detective-book-input')?.value || '').trim();
    const chapVal = parseInt(document.getElementById('detective-chapter-input')?.value, 10);
    const versRaw = (document.getElementById('detective-verse-input')?.value || '').trim();

    let isMatch = false;

    const referencePattern = /^(.+?)\s+(\d+)\s*[:.]\s*(\d+)(?:\s*[-–]\s*(\d+))?$/;
    const expected = target.ref.match(referencePattern);
    const aliases = {
      psaumes: ['psaume', 'ps'], proverbes: ['proverbe', 'pr', 'prov'], romains: ['rm', 'rom'],
      matthieu: ['mt', 'mat', 'matt'], jean: ['jn'], genese: ['gn', 'gen'], exode: ['ex', 'exo'],
      deuteronome: ['dt', 'deut'], josue: ['jos'], ephesiens: ['ep', 'eph'], philippiens: ['ph', 'phil'],
      galates: ['ga', 'gal'], colossiens: ['col'], hebreux: ['he', 'heb'], jacques: ['jc', 'jac'],
      apocalypse: ['ap', 'apo'], jeremie: ['jr', 'jer'], esaie: ['es', 'esa'], lamentations: ['lm', 'lam'],
      michee: ['mi', 'mic'], marc: ['mc', 'mar'], luc: ['lc'], actes: ['ac', 'act'],
      '1corinthiens': ['1co', '1cor'], '2corinthiens': ['2co', '2cor'],
      '1pierre': ['1pi', '1p'], '2timothee': ['2tm', '2tim'], '1jean': ['1jn', '1j']
    };
    const matchesBook = value => {
      const entered = normalizeWord(value);
      const book = normalizeWord(target.book);
      return entered === book || (aliases[book] || []).includes(entered);
    };
    const matchesReference = value => {
      const found = value.match(referencePattern);
      return Boolean(found && expected && matchesBook(found[1]) &&
        Number(found[2]) === Number(expected[2]) &&
        Number(found[3]) === Number(expected[3]) &&
        Number(found[4] || found[3]) === Number(expected[4] || expected[3]));
    };

    // Vérification de la référence complète ou par champs séparés
    if (directVal) {
      const normalized = directVal.replace(/\s+/g, ' ').replace(/\s*[-–]\s*/g, '-').replace(/\s*([:.])\s*/g, '$1');
      isMatch = matchesReference(normalized);
    } else {
      const expectedChap = expected ? Number(expected[2]) : target.chapter;
      const chapOk = chapVal === expectedChap;
      const cleanVers = versRaw.replace(/\s*[-–]\s*/g, '-');
      const range = cleanVers.match(/^(\d+)(?:-(\d+))?$/);
      const expectedStart = expected ? Number(expected[3]) : target.verse;
      const expectedEnd = expected ? Number(expected[4] || expected[3]) : target.verse;
      const verseOk = Boolean(range && (
        (Number(range[1]) === expectedStart && Number(range[2] || range[1]) === expectedEnd) ||
        Number(range[1]) === expectedStart
      ));
      isMatch = matchesBook(bookVal) && chapOk && verseOk;
    }

    const feedback = document.getElementById('detective-feedback');
    const nextBtn = document.getElementById('detective-next-btn');
    if (!feedback) return;
    feedback.hidden = false;

    if (isMatch) {
      state.detectiveSolved = true;
      playAudioChime(true);
      feedback.className = 'vb-feedback-banner success';
      feedback.innerHTML = `
        <h4 style="margin:0 0 0.4rem; font-family:var(--vb-serif); font-size:1.25rem;">Bonne réponse</h4>
        <p style="margin:0 0 0.6rem;">Il s'agissait bien de <strong>${escapeHtml(target.ref)}</strong>.</p>
        <p style="margin:0; font-size:0.9rem; font-style:italic;">${escapeHtml(target.context || '')}</p>
      `;
      if (nextBtn) nextBtn.hidden = false;
    } else {
      playAudioChime(false);
      feedback.className = 'vb-feedback-banner failure';
      feedback.innerHTML = `
        <h4 style="margin:0 0 0.4rem; font-family:var(--vb-serif); font-size:1.25rem;">Pas tout à fait...</h4>
        <p style="margin:0;">Vérifiez le livre, le chapitre et le verset, puis réessayez.</p>
      `;
    }
  }

  function giveUpDetective() {
    const target = state.detectiveVerse;
    if (!target) return;
    const feedback = document.getElementById('detective-feedback');
    const nextBtn = document.getElementById('detective-next-btn');
    if (!feedback) return;
    feedback.hidden = false;
    feedback.className = 'vb-feedback-banner failure';
    feedback.innerHTML = `
      <h4 style="margin:0 0 0.4rem; font-family:var(--vb-serif); font-size:1.25rem;">Solution révélée</h4>
      <p style="margin:0 0 0.6rem;">La référence exacte était <strong>${escapeHtml(target.ref)}</strong>.</p>
      <p style="margin:0; font-size:0.9rem; font-style:italic;">${escapeHtml(target.context || '')}</p>
    `;
    if (nextBtn) nextBtn.hidden = false;
  }

  // ==========================================================================
  // 7. Logique Mode 3 : FLASH QUIZZ (QCM Référence ➔ Verset)
  // ==========================================================================
  function initQuiz() {
    state.quizIndex = 0;
    state.quizScore = 0;
    state.quizStreak = 0;
    state.quizAnswerLocked = false;

    const deckPool = getDeckVersesByKey(state.activeDeck);
    const shuffled = [...deckPool].sort(() => 0.5 - Math.random());
    state.quizTotalQuestions = Math.min(10, Math.max(1, shuffled.length));
    state.quizSessionPool = shuffled.slice(0, state.quizTotalQuestions);

    const resultsCard = document.getElementById('quiz-results-card');
    const quizCard = document.querySelector('.vb-quiz-card');
    const optionsCont = document.getElementById('quiz-options-container');
    const footer = document.getElementById('quiz-footer');

    if (resultsCard) resultsCard.hidden = true;
    if (quizCard) quizCard.hidden = false;
    if (optionsCont) optionsCont.hidden = false;
    if (footer) footer.hidden = true;

    renderQuizQuestion();
  }

  function renderQuizQuestion() {
    state.quizAnswerLocked = false;
    const target = state.quizSessionPool[state.quizIndex];
    if (!target) {
      showQuizResults();
      return;
    }

    const currentQEl = document.getElementById('quiz-current-q');
    const currentScoreEl = document.getElementById('quiz-current-score');
    const streakEl = document.getElementById('quiz-streak');
    const progressFill = document.getElementById('quiz-progress-fill');
    const targetRefEl = document.getElementById('quiz-target-ref');
    const themeHintEl = document.getElementById('quiz-theme-hint');
    const footer = document.getElementById('quiz-footer');

    if (currentQEl) currentQEl.textContent = state.quizIndex + 1;
    if (currentScoreEl) currentScoreEl.textContent = state.quizScore;
    if (streakEl) streakEl.textContent = String(state.quizStreak);
    if (progressFill) progressFill.style.width = `${((state.quizIndex + 1) / state.quizTotalQuestions) * 100}%`;
    if (targetRefEl) targetRefEl.textContent = target.ref;
    if (themeHintEl) themeHintEl.textContent = `Thématique : ${target.theme}`;
    if (footer) footer.hidden = true;

    const allPool = getAllVerses();
    const distractors = allPool.filter(v => v.id !== target.id)
      .sort(() => 0.5 - Math.random())
      .slice(0, 3);

    const options = [target, ...distractors].sort(() => 0.5 - Math.random());

    const container = document.getElementById('quiz-options-container');
    if (!container) return;
    container.innerHTML = '';

    const letters = ['A', 'B', 'C', 'D'];
    options.forEach((opt, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'vb-quiz-option';
      btn.innerHTML = `
        <span class="vb-quiz-letter">${letters[idx]}</span>
        <span>« ${escapeHtml(opt.text_lsg)} »</span>
      `;
      btn.addEventListener('click', () => handleQuizAnswer(opt.id === target.id, btn, target));
      container.appendChild(btn);
    });
  }

  function handleQuizAnswer(isCorrect, selectedBtn, targetVerse) {
    if (state.quizAnswerLocked) return;
    state.quizAnswerLocked = true;

    const allButtons = document.querySelectorAll('.vb-quiz-option');
    allButtons.forEach(btn => btn.classList.add('locked'));

    playAudioChime(isCorrect);

    if (isCorrect) {
      selectedBtn.classList.add('correct');
      state.quizScore += 100;
      state.quizStreak++;
    } else {
      selectedBtn.classList.add('wrong');
      state.quizStreak = 0;
      allButtons.forEach(btn => {
        if (btn.textContent.includes(targetVerse.text_lsg.slice(0, 20))) {
          btn.classList.add('correct');
        }
      });
    }

    const footer = document.getElementById('quiz-footer');
    const explEl = document.getElementById('quiz-explanation-text');
    if (footer && explEl) {
      footer.hidden = false;
      explEl.innerHTML = `
        <strong>${escapeHtml(targetVerse.ref)} :</strong> ${escapeHtml(targetVerse.context || "Un verset fondateur des Écritures.")}
      `;
    }
  }

  function showQuizResults() {
    const resultsCard = document.getElementById('quiz-results-card');
    const quizCard = document.querySelector('.vb-quiz-card');
    const optionsCont = document.getElementById('quiz-options-container');
    const footer = document.getElementById('quiz-footer');

    if (quizCard) quizCard.hidden = true;
    if (optionsCont) optionsCont.hidden = true;
    if (footer) footer.hidden = true;
    if (resultsCard) resultsCard.hidden = false;

    const finalScoreEl = document.getElementById('quiz-final-score');
    const finalMsgEl = document.getElementById('quiz-final-msg');
    const trophyEl = document.getElementById('quiz-trophy');

    const totalPts = state.quizScore;
    const correctCount = Math.round(totalPts / 100);

    if (finalScoreEl) finalScoreEl.textContent = `Score final : ${correctCount} / 10 (${totalPts} pts)`;

    if (correctCount === 10) {
      if (trophyEl) trophyEl.textContent = '100 %';
      if (finalMsgEl) finalMsgEl.textContent = "Score parfait ! Votre familiarité avec les Écritures est exemplaire.";
    } else if (correctCount >= 8) {
      if (trophyEl) trophyEl.textContent = `${correctCount}/10`;
      if (finalMsgEl) finalMsgEl.textContent = "Remarquable score ! Vous possédez une assise biblique très solide.";
    } else if (correctCount >= 5) {
      if (trophyEl) trophyEl.textContent = `${correctCount}/10`;
      if (finalMsgEl) finalMsgEl.textContent = "Bon niveau ! Continuez à graver ces passages régulièrement pour affiner vos réflexes.";
    } else {
      if (trophyEl) trophyEl.textContent = `${correctCount}/10`;
      if (finalMsgEl) finalMsgEl.textContent = "Chaque graine semée porte son fruit. N'hésitez pas à relire les textes dans la bibliothèque !";
    }

    const stats = getStats();
    stats.quizAttempts = (stats.quizAttempts || 0) + 1;
    stats.quizBestScore = Math.max(stats.quizBestScore || 0, correctCount);
    try { localStorage.setItem('verbum_stats', JSON.stringify(stats)); } catch (e) { console.warn('Impossible de sauvegarder le résultat du quiz', e); }
    renderStatsRibbon();
  }

  function playAudioChime(success) {
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      const ctx = new AudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.connect(gain);
      gain.connect(ctx.destination);

      if (success) {
        osc.frequency.setValueAtTime(523.25, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(783.99, ctx.currentTime + 0.15);
        gain.gain.setValueAtTime(0.12, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);
        osc.start();
        osc.stop(ctx.currentTime + 0.35);
      } else {
        osc.frequency.setValueAtTime(220, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(174.61, ctx.currentTime + 0.2);
        gain.gain.setValueAtTime(0.12, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
        osc.start();
        osc.stop(ctx.currentTime + 0.3);
      }
    } catch (e) {
      // Audio silencieux si non supporté
    }
  }

  // ==========================================================================
  // 8. Studio Audio Méditatif (Boucle & Vitesse) + Dictée Vocale au Micro
  // ==========================================================================
  function stopAudioPlayback() {
    if (state.audioLoopTimer) {
      clearTimeout(state.audioLoopTimer);
      state.audioLoopTimer = null;
    }
    state.audioPlaying = false;
    state.audioLoopCount = 0;
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    updateAudioButtonsUI();
  }

  function updateAudioButtonsUI() {
    const speakBtn = document.getElementById('audio-speak-btn');
    const loopBtn = document.getElementById('audio-loop-btn');
    const rateBtn = document.getElementById('audio-rate-btn');

    if (speakBtn) {
      speakBtn.classList.toggle('is-speaking', state.audioPlaying);
      speakBtn.textContent = state.audioPlaying ? '⏹ Arrêter' : 'Écouter';
    }
    if (loopBtn) {
      loopBtn.setAttribute('aria-pressed', String(state.audioLoop));
      loopBtn.classList.toggle('is-active', state.audioLoop);
      loopBtn.textContent = state.audioLoop && state.audioLoopCount > 0
        ? `Boucle (×${state.audioLoopCount})`
        : 'Boucle';
    }
    if (rateBtn) {
      rateBtn.textContent = `${state.audioRate}×`;
    }
  }

  function speakCurrentVerse() {
    if (!('speechSynthesis' in window)) {
      showVerbumAlert("La synthèse vocale n'est pas disponible dans ce navigateur.", "Audio non disponible");
      return;
    }

    const synth = window.speechSynthesis;
    if (synth.speaking || state.audioPlaying) {
      stopAudioPlayback();
      return;
    }

    startUtteranceCycle();
  }

  function startUtteranceCycle() {
    if (!('speechSynthesis' in window)) return;
    const synth = window.speechSynthesis;
    synth.cancel();

    const textToRead = `${state.currentVerse.ref}. ${getCanonicalText()}`;
    const utterance = new SpeechSynthesisUtterance(textToRead);
    utterance.lang = 'fr-FR';
    utterance.rate = state.audioRate;
    utterance.pitch = 1.0;

    const voices = synth.getVoices();
    const frVoice = voices.find(v => v.lang.startsWith('fr') && (v.name.includes('Natural') || v.name.includes('Premium') || v.name.includes('Google') || v.name.includes('Thomas') || v.name.includes('Amelie')));
    if (frVoice) utterance.voice = frVoice;

    state.audioPlaying = true;
    if (state.audioLoop) {
      state.audioLoopCount++;
    }
    updateAudioButtonsUI();

    utterance.onend = () => {
      if (state.audioLoop && state.audioPlaying) {
        state.audioLoopTimer = setTimeout(() => {
          if (state.audioLoop && state.audioPlaying) {
            startUtteranceCycle();
          }
        }, 2200);
      } else {
        state.audioPlaying = false;
        updateAudioButtonsUI();
      }
    };

    utterance.onerror = () => {
      state.audioPlaying = false;
      updateAudioButtonsUI();
    };

    synth.speak(utterance);
  }

  function toggleAudioLoop() {
    state.audioLoop = !state.audioLoop;
    if (!state.audioLoop) {
      state.audioLoopCount = 0;
      if (state.audioLoopTimer) {
        clearTimeout(state.audioLoopTimer);
        state.audioLoopTimer = null;
      }
    } else if (!state.audioPlaying) {
      startUtteranceCycle();
      showVerbumToast("Mode répétition méditative activé : le verset sera relu en boucle.", "info");
    }
    updateAudioButtonsUI();
  }

  function cycleAudioRate() {
    const rates = [0.8, 0.95, 1.15];
    const idx = rates.indexOf(state.audioRate);
    state.audioRate = rates[(idx + 1) % rates.length];
    updateAudioButtonsUI();
    const labels = { 0.8: 'Cadence lente (0.8×)', 0.95: 'Cadence posée (0.95×)', 1.15: 'Cadence fluide (1.15×)' };
    showVerbumToast(labels[state.audioRate] || `Vitesse ${state.audioRate}×`, 'info');
  }

  // Dictée vocale au microphone (Web Speech Recognition)
  function stopVoiceDictation() {
    if (state.speechRecognizer) {
      try { state.speechRecognizer.stop(); } catch (e) { /* ignore */ }
      state.speechRecognizer = null;
    }
    state.voiceRecording = false;
    const voiceBtn = document.getElementById('voice-dictation-btn');
    const voiceLabel = document.getElementById('voice-btn-label');
    const voiceBanner = document.getElementById('voice-status-banner');
    if (voiceBtn) {
      voiceBtn.classList.remove('is-recording');
      voiceBtn.setAttribute('aria-pressed', 'false');
    }
    if (voiceLabel) voiceLabel.textContent = 'Dicter au micro';
    if (voiceBanner) voiceBanner.hidden = true;
  }

  function toggleVoiceDictation() {
    if (state.voiceRecording) {
      stopVoiceDictation();
      return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      showVerbumAlert("La reconnaissance vocale au microphone n'est pas prise en charge par ce navigateur (essayez Chrome ou Edge).", "Dictée vocale indisponible");
      return;
    }

    stopAudioPlayback();

    const recognizer = new SpeechRecognition();
    recognizer.lang = 'fr-FR';
    recognizer.continuous = true;
    recognizer.interimResults = true;

    const textarea = document.getElementById('practice-input');
    const baseText = textarea ? textarea.value.trim() : '';

    recognizer.onstart = () => {
      state.voiceRecording = true;
      state.speechRecognizer = recognizer;
      const voiceBtn = document.getElementById('voice-dictation-btn');
      const voiceLabel = document.getElementById('voice-btn-label');
      const voiceBanner = document.getElementById('voice-status-banner');
      if (voiceBtn) {
        voiceBtn.classList.add('is-recording');
        voiceBtn.setAttribute('aria-pressed', 'true');
      }
      if (voiceLabel) voiceLabel.textContent = 'Arrêter le micro';
      if (voiceBanner) voiceBanner.hidden = false;
    };

    recognizer.onresult = (event) => {
      let transcript = '';
      for (let i = 0; i < event.results.length; i++) {
        transcript += event.results[i][0].transcript + ' ';
      }
      if (textarea) {
        textarea.value = (baseText ? baseText + ' ' : '') + transcript.trim();
        state.practiceRecorded = false;
        updateCounters();
      }
    };

    recognizer.onerror = (event) => {
      stopVoiceDictation();
      if (event.error !== 'aborted' && event.error !== 'no-speech') {
        showVerbumToast("Impossible de capter le microphone. Vérifiez l'autorisation audio du navigateur.", "warning");
      }
    };

    recognizer.onend = () => {
      stopVoiceDictation();
    };

    try {
      recognizer.start();
    } catch (e) {
      stopVoiceDictation();
    }
  }

  // ==========================================================================
  // 9. Bibliothèque, Filtres SRS & Sauvegarde JSON
  // ==========================================================================
  function renderBiblioDirectory(filterText = "") {
    const listEl = document.getElementById('biblio-verses-list');
    if (!listEl) return;

    const term = normalizeWord(filterText);
    const stats = getStats();
    const practiced = stats.practicedVerses || {};
    const activeFilter = state.reviewMode ? 'due' : state.biblioFilter;

    let filtered = getAllVerses().filter(v => {
      if (!term) return true;
      return normalizeWord(v.ref).includes(term) ||
             normalizeWord(v.theme).includes(term) ||
             normalizeWord(v.text_lsg).includes(term) ||
             normalizeWord(v.book).includes(term);
    });

    if (activeFilter === 'due') {
      filtered = filtered.filter(v => isVerseDue(v.id, stats));
      filtered.sort((a, b) => (practiced[a.id]?.bestBlankAccuracy ?? practiced[a.id]?.bestAccuracy ?? 0) - (practiced[b.id]?.bestBlankAccuracy ?? practiced[b.id]?.bestAccuracy ?? 0));
    } else if (activeFilter === 'learning') {
      filtered = filtered.filter(v => {
        const box = practiced[v.id]?.srsBox || 0;
        return practiced[v.id]?.count > 0 && box < 3;
      });
    } else if (activeFilter === 'mastered') {
      filtered = filtered.filter(v => (practiced[v.id]?.srsBox || 0) >= 3);
    } else if (activeFilter === 'favorites') {
      filtered = filtered.filter(v => state.favorites.includes(v.id));
    } else if (activeFilter === 'custom') {
      filtered = filtered.filter(v => String(v.id).startsWith('custom-'));
    }

    const reviewBtn = document.getElementById('biblio-review-toggle');
    if (reviewBtn) {
      reviewBtn.setAttribute('aria-pressed', String(activeFilter === 'due'));
      reviewBtn.textContent = activeFilter === 'due' ? 'Tout le corpus' : 'À réviser';
    }

    document.querySelectorAll('.vb-biblio-filters .vb-pill').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.biblioFilter === activeFilter);
    });

    const resultCount = document.getElementById('biblio-result-count');
    if (resultCount) {
      resultCount.textContent = activeFilter === 'due'
        ? `${filtered.length} passage${filtered.length > 1 ? 's' : ''} à réviser dans la file SRS.`
        : `${filtered.length} passage${filtered.length > 1 ? 's' : ''} affiché${filtered.length > 1 ? 's' : ''}${state.customVerses.length ? ` · ${state.customVerses.length} personnel${state.customVerses.length > 1 ? 's' : ''}` : ''}.`;
    }

    listEl.innerHTML = '';
    if (filtered.length === 0) {
      listEl.innerHTML = `<p style="grid-column: 1 / -1; text-align: center; color: var(--vb-muted); padding: 2rem;">${activeFilter === 'due' && !term ? 'Aucun passage en attente de révision SRS pour le moment. Pratiquez un nouveau verset !' : 'Aucun verset ne correspond à ce filtre.'}</p>`;
      return;
    }

    filtered.forEach(verse => {
      const rec = getVerseRecord(verse.id);
      const srsInfo = SRS_LEVELS[rec.srsBox] || SRS_LEVELS[0];
      const isFav = state.favorites.includes(verse.id);
      const isCustom = String(verse.id).startsWith('custom-');

      const dotsHtml = STEP_ORDER.map(st => {
        const d = rec.stepsDone?.[st] ? 'done' : '';
        return `<span class="vb-step-dot ${d}" title="Étape ${st}"></span>`;
      }).join('');

      const progressLabel = rec.count
        ? `${rec.count} entraînement${rec.count > 1 ? 's' : ''} · précision max ${rec.bestAccuracy}%${rec.nextReview ? ` · révision : ${rec.nextReview}` : ''}`
        : 'Pas encore travaillé';

      const card = document.createElement('div');
      card.className = 'vb-biblio-item';
      card.innerHTML = `
        <div>
          <div class="vb-biblio-item-top">
            <span class="vb-biblio-ref">${escapeHtml(verse.ref)}</span>
            <span class="vb-badge vb-badge-soft">${escapeHtml(verse.theme)}</span>
          </div>
          <div class="vb-biblio-meta-row">
            <span class="vb-badge vb-badge-srs ${rec.srsBox >= 3 ? 'srs-high' : ''}">SRS ${rec.srsBox}/5 · ${srsInfo.label}</span>
            <span class="vb-step-dots" title="Étapes du parcours validées (1 à 4)">${dotsHtml}</span>
          </div>
          <p class="vb-biblio-quote">« ${escapeHtml(verse.text_lsg)} »</p>
        </div>
        <div>
          <p class="vb-biblio-progress">${escapeHtml(progressLabel)}</p>
          <div class="vb-biblio-actions">
            <button type="button" class="vb-btn vb-btn-primary vb-btn-sm btn-practice-verse">
              Mémoriser ce verset
            </button>
            <div class="vb-biblio-actions-right">
              <button type="button" class="vb-tool-btn btn-fav-verse ${isFav ? 'is-active' : ''}" title="Favori">${isFav ? '★' : '☆'}</button>
              ${isCustom ? `<button type="button" class="vb-tool-btn btn-del-verse" title="Supprimer ce verset personnel">✕</button>` : ''}
            </div>
          </div>
        </div>
      `;

      card.querySelector('.btn-practice-verse').addEventListener('click', () => {
        loadVerse(verse);
        document.getElementById('tab-graver').click();
        window.scrollTo({ top: 280, behavior: 'smooth' });
      });

      card.querySelector('.btn-fav-verse').addEventListener('click', () => {
        toggleFavoriteVerse(verse.id);
      });

      const delBtn = card.querySelector('.btn-del-verse');
      if (delBtn) {
        delBtn.addEventListener('click', () => {
          deleteCustomVerse(verse.id);
        });
      }

      listEl.appendChild(card);
    });
  }

  function toggleFavoriteVerse(verseId) {
    const idx = state.favorites.indexOf(verseId);
    if (idx === -1) {
      state.favorites.push(verseId);
      showVerbumToast("Verset ajouté à vos favoris ★", "success");
    } else {
      state.favorites.splice(idx, 1);
      showVerbumToast("Verset retiré des favoris", "info");
    }
    saveFavorites(state.favorites);
    updateVerseMetaAndJourneyUI();
    renderGlobalDeckBar();
    renderFlashcard();
    renderMySetsPanel();
    renderBiblioDirectory(document.getElementById('biblio-search')?.value || '');
  }

  function deleteCustomVerse(verseId) {
    state.customVerses = state.customVerses.filter(v => v.id !== verseId);
    try {
      localStorage.setItem('verbum_custom_verses', JSON.stringify(state.customVerses));
    } catch (e) { /* ignore */ }
    if (state.currentVerse?.id === verseId) {
      loadVerse(BIBLE_VERSES[0]);
    }
    populateFilters();
    renderGlobalDeckBar();
    renderMySetsPanel();
    initFlashcards();
    renderStatsRibbon();
    renderBiblioDirectory(document.getElementById('biblio-search')?.value || '');
    showVerbumToast("Verset personnel supprimé.", "info");
  }

  function exportVerbumData() {
    const payload = {
      app: 'Verbum',
      exportedAt: new Date().toISOString(),
      stats: getStats(),
      customVerses: state.customVerses,
      customLists: state.customLists,
      favorites: state.favorites
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `verbum-progression-${getTodayISO()}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showVerbumToast("Sauvegarde JSON exportée avec succès.", "success");
  }

  function importVerbumData(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(String(reader.result || '{}'));
        if (data.stats && typeof data.stats === 'object') {
          saveStats(data.stats);
        }
        if (Array.isArray(data.customVerses)) {
          state.customVerses = data.customVerses.filter(v => v && v.id && v.ref && v.text_lsg);
          localStorage.setItem('verbum_custom_verses', JSON.stringify(state.customVerses));
        }
        if (Array.isArray(data.customLists)) {
          state.customLists = data.customLists.filter(l => typeof l === 'string' && l.trim());
          saveCustomLists(state.customLists);
        }
        if (Array.isArray(data.favorites)) {
          state.favorites = data.favorites;
          saveFavorites(state.favorites);
        }
        populateFilters();
        renderGlobalDeckBar();
        renderMySetsPanel();
        initFlashcards();
        updateVerseMetaAndJourneyUI();
        renderStatsRibbon();
        renderBiblioDirectory(document.getElementById('biblio-search')?.value || '');
        showVerbumToast("Progression et listes personnelles restaurées avec succès !", "success");
      } catch (err) {
        showVerbumAlert("Le fichier JSON sélectionné n'est pas une sauvegarde Verbum valide.", "Importation impossible");
      }
    };
    reader.readAsText(file);
  }

  // ==========================================================================
  // 9B. Barre Globale de Paquet d'Étude & Mode Cartes Flash 3D (Façon Quizlet)
  // ==========================================================================
  function renderGlobalDeckBar() {
    const container = document.getElementById('global-deck-pills');
    if (!container) return;

    const dueCount = getDueVerses().length;
    const customCount = state.customVerses.length;
    const favCount = state.favorites.length;
    const listNames = getAllPersonalListNames();

    const basePills = [
      { key: 'all', label: `Tout le corpus (${getAllVerses().length})` },
      { key: 'custom', label: `Mes versets (${customCount})` },
      { key: 'due', label: `À réviser (${dueCount})` },
      { key: 'favorites', label: `★ Favoris (${favCount})` }
    ];

    const listPills = listNames.map(name => {
      const count = state.customVerses.filter(v => (v.listName || v.theme) === name).length;
      return { key: `list:${name}`, label: `📁 ${name} (${count})` };
    });

    const allPills = [...basePills, ...listPills];

    container.innerHTML = allPills.map(p => `
      <button type="button" class="vb-deck-pill ${state.activeDeck === p.key ? 'active' : ''}" data-deck="${escapeHtml(p.key)}">
        ${escapeHtml(p.label)}
      </button>
    `).join('');
  }

  function setActiveDeck(deckKey, options = {}) {
    if (deckKey === 'custom' && state.customVerses.length === 0) {
      showVerbumToast("Vous n'avez pas encore ajouté de verset personnel. Créez votre première fiche ici !", "info");
      document.getElementById('tab-my-sets')?.click();
      return;
    }
    if (deckKey === 'favorites' && state.favorites.length === 0) {
      showVerbumToast("Aucun favori pour l'instant : cliquez sur « ☆ Favori » sur un verset pour l'épingler.", "info");
      return;
    }
    if (deckKey === 'due' && getDueVerses().length === 0) {
      showVerbumToast("Aucun verset en attente de révision SRS aujourd'hui !", "info");
      return;
    }

    state.activeDeck = deckKey;
    renderGlobalDeckBar();

    const pool = getDeckVersesByKey(deckKey);
    if (pool.length > 0 && !options.keepCurrentVerse) {
      loadVerse(pool[0]);
    } else {
      updateVerseMetaAndJourneyUI();
    }

    initFlashcards(pool);
    pickDetectiveVerse();
    initQuiz();
  }

  // Mode Cartes Flash 3D (Quizlet)
  function initFlashcards(customPool) {
    const pool = Array.isArray(customPool) && customPool.length > 0
      ? [...customPool]
      : getDeckVersesByKey(state.activeDeck);

    state.fcPool = pool;
    state.fcIndex = 0;
    state.fcFlipped = false;
    state.fcKnownIds = [];
    state.fcReviewIds = [];

    const completeCard = document.getElementById('fc-complete-card');
    const stageWrap = document.getElementById('fc-stage-wrap');
    const actionsBar = document.getElementById('fc-actions-bar');
    if (completeCard) completeCard.hidden = true;
    if (stageWrap) stageWrap.hidden = false;
    if (actionsBar) actionsBar.hidden = false;

    renderFlashcard();
  }

  function renderFlashcard() {
    const pool = state.fcPool;
    if (!pool || pool.length === 0) return;

    if (state.fcIndex >= pool.length) {
      showFlashcardComplete();
      return;
    }
    if (state.fcIndex < 0) state.fcIndex = 0;

    const verse = pool[state.fcIndex];
    const cardEl = document.getElementById('fc-card');
    state.fcFlipped = false;
    if (cardEl) cardEl.classList.remove('is-flipped');

    const knownCountEl = document.getElementById('fc-known-count');
    const reviewCountEl = document.getElementById('fc-review-count');
    const progressLabel = document.getElementById('fc-progress-label');
    const progressFill = document.getElementById('fc-progress-fill');
    const dirBtn = document.getElementById('fc-flip-dir-btn');

    if (knownCountEl) knownCountEl.textContent = String(state.fcKnownIds.length);
    if (reviewCountEl) reviewCountEl.textContent = String(state.fcReviewIds.length);
    if (progressLabel) progressLabel.textContent = `Carte ${state.fcIndex + 1} / ${pool.length}`;
    if (progressFill) {
      const pct = Math.round(((state.fcIndex + 1) / pool.length) * 100);
      progressFill.style.width = `${pct}%`;
    }
    if (dirBtn) {
      dirBtn.textContent = state.fcFrontIsRef ? 'Recto : Référence' : 'Recto : Verset';
    }

    const frontTag = document.getElementById('fc-front-tag');
    const frontBadge = document.getElementById('fc-front-list-badge');
    const frontText = document.getElementById('fc-front-text');
    const frontHint = document.getElementById('fc-front-hint');

    const backTag = document.getElementById('fc-back-tag');
    const backRef = document.getElementById('fc-back-ref');
    const backText = document.getElementById('fc-back-text');
    const backNote = document.getElementById('fc-back-note');
    const favBtn = document.getElementById('fc-fav-btn');

    const vText = getFullVerseText(verse);
    const listLabel = verse.listName || verse.theme || 'Biblique';

    if (frontBadge) frontBadge.textContent = listLabel;
    if (favBtn) {
      const isFav = state.favorites.includes(verse.id);
      favBtn.textContent = isFav ? '★' : '☆';
      favBtn.classList.toggle('is-active', isFav);
    }

    if (state.fcFrontIsRef) {
      if (frontTag) frontTag.textContent = 'RECTO · RÉFÉRENCE';
      if (frontText) frontText.textContent = verse.ref;
      if (frontHint) frontHint.textContent = 'Récite le verset de mémoire, puis touche la carte pour vérifier.';
      if (backTag) backTag.textContent = 'VERSO · TEXTE DU VERSET';
      if (backRef) backRef.textContent = verse.ref;
      if (backText) backText.textContent = `« ${vText} »`;
    } else {
      if (frontTag) frontTag.textContent = 'RECTO · TEXTE DU VERSET';
      if (frontText) frontText.textContent = `« ${vText} »`;
      if (frontHint) frontHint.textContent = 'Identifie la référence exacte, puis touche la carte pour vérifier.';
      if (backTag) backTag.textContent = 'VERSO · RÉFÉRENCE';
      if (backRef) backRef.textContent = listLabel;
      if (backText) backText.textContent = verse.ref;
    }

    if (backNote) {
      backNote.textContent = verse.context || '';
    }
  }

  function flipFlashcard() {
    const cardEl = document.getElementById('fc-card');
    if (!cardEl) return;
    state.fcFlipped = !state.fcFlipped;
    cardEl.classList.toggle('is-flipped', state.fcFlipped);
  }

  function markFlashcard(isKnown) {
    const verse = state.fcPool[state.fcIndex];
    if (!verse) return;

    state.fcKnownIds = state.fcKnownIds.filter(id => id !== verse.id);
    state.fcReviewIds = state.fcReviewIds.filter(id => id !== verse.id);

    if (isKnown) {
      state.fcKnownIds.push(verse.id);
      playAudioChime(true);
    } else {
      state.fcReviewIds.push(verse.id);
    }

    state.fcIndex++;
    renderFlashcard();
  }

  function showFlashcardComplete() {
    const completeCard = document.getElementById('fc-complete-card');
    const stageWrap = document.getElementById('fc-stage-wrap');
    const actionsBar = document.getElementById('fc-actions-bar');
    const summaryEl = document.getElementById('fc-complete-summary');
    const retryMissedBtn = document.getElementById('fc-retry-missed-btn');

    if (stageWrap) stageWrap.hidden = true;
    if (actionsBar) actionsBar.hidden = true;
    if (completeCard) completeCard.hidden = false;

    const kCount = state.fcKnownIds.length;
    const rCount = state.fcReviewIds.length;

    if (summaryEl) {
      summaryEl.textContent = `Bilan de la session : ${kCount} carte${kCount > 1 ? 's' : ''} connue${kCount > 1 ? 's' : ''} · ${rCount} carte${rCount > 1 ? 's' : ''} encore à revoir.`;
    }
    if (retryMissedBtn) {
      retryMissedBtn.hidden = rCount === 0;
      retryMissedBtn.textContent = `Revoir uniquement les ${rCount} carte${rCount > 1 ? 's' : ''} « À revoir »`;
    }
  }

  // ==========================================================================
  // 9C. Studio « Mes Listes & Versets » (Création, Édition & Import Quizlet)
  // ==========================================================================
  function renderMySetsPanel() {
    const chipsContainer = document.getElementById('my-lists-chips');
    const activeTitle = document.getElementById('active-list-title');
    const activeCountSub = document.getElementById('active-list-count-sub');
    const cardsContainer = document.getElementById('mycards-list-container');
    const searchQuery = normalizeWord(document.getElementById('mycards-search-input')?.value || '');

    const listNames = getAllPersonalListNames();

    // Suggestions personnalisées Nocturne Glacial (sans <datalist> OS natif)
    document.querySelectorAll('[data-vb-combo]').forEach(wrap => {
      const input = wrap.querySelector('input');
      const panel = wrap.querySelector('.vb-combo-panel');
      if (!input || !panel) return;
      wrap._vbListNames = listNames;
      if (!wrap._vbComboBound) {
        wrap._vbComboBound = true;
        const populate = () => {
          const names = wrap._vbListNames || [];
          const q = input.value.trim().toLowerCase();
          const filtered = names.filter(n => !q || n.toLowerCase().includes(q));
          panel.innerHTML = filtered.map(n =>
            `<button type="button" class="vb-combo-opt${n.toLowerCase() === q ? ' is-selected' : ''}" role="option" data-val="${escapeHtml(n)}">${escapeHtml(n)}</button>`
          ).join('');
          const open = filtered.length > 0;
          panel.hidden = !open;
          input.setAttribute('aria-expanded', String(open));
        };
        input.addEventListener('focus', populate);
        input.addEventListener('input', populate);
        input.addEventListener('keydown', e => {
          if (e.key === 'Escape') { panel.hidden = true; input.setAttribute('aria-expanded', 'false'); }
          else if (e.key === 'ArrowDown' && !panel.hidden) { e.preventDefault(); panel.querySelector('.vb-combo-opt')?.focus(); }
        });
        panel.addEventListener('mousedown', e => {
          const btn = e.target.closest('.vb-combo-opt');
          if (!btn) return;
          e.preventDefault();
          input.value = btn.dataset.val;
          panel.hidden = true;
          input.setAttribute('aria-expanded', 'false');
        });
        panel.addEventListener('keydown', e => {
          const opts = [...panel.querySelectorAll('.vb-combo-opt')];
          const idx = opts.indexOf(document.activeElement);
          if (e.key === 'ArrowDown') { e.preventDefault(); opts[Math.min(opts.length - 1, idx + 1)]?.focus(); }
          else if (e.key === 'ArrowUp') { e.preventDefault(); (idx > 0 ? opts[idx - 1] : input).focus(); }
          else if (e.key === 'Enter' && idx >= 0) { e.preventDefault(); input.value = opts[idx].dataset.val; panel.hidden = true; input.setAttribute('aria-expanded', 'false'); input.focus(); }
          else if (e.key === 'Escape') { panel.hidden = true; input.setAttribute('aria-expanded', 'false'); input.focus(); }
        });
        document.addEventListener('click', e => {
          if (!wrap.contains(e.target)) { panel.hidden = true; input.setAttribute('aria-expanded', 'false'); }
        });
      }
    });

    if (chipsContainer) {
      const allChip = `
        <button type="button" class="vb-set-chip ${state.selectedMySetList === 'all' ? 'active' : ''}" data-myset-list="all">
          <span>Tous mes versets</span>
          <span class="vb-set-chip-count">(${state.customVerses.length})</span>
        </button>
      `;
      const otherChips = listNames.map(name => {
        const c = state.customVerses.filter(v => (v.listName || v.theme) === name).length;
        const isAct = state.selectedMySetList === name;
        return `
          <button type="button" class="vb-set-chip ${isAct ? 'active' : ''}" data-myset-list="${escapeHtml(name)}">
            <span>📁 ${escapeHtml(name)}</span>
            <span class="vb-set-chip-count">(${c})</span>
          </button>
        `;
      }).join('');
      chipsContainer.innerHTML = allChip + otherChips;
    }

    let filteredCards = [...state.customVerses];
    if (state.selectedMySetList !== 'all') {
      filteredCards = filteredCards.filter(v => (v.listName || v.theme) === state.selectedMySetList);
    }
    if (searchQuery) {
      filteredCards = filteredCards.filter(v =>
        normalizeWord(v.ref).includes(searchQuery) ||
        normalizeWord(v.text_lsg).includes(searchQuery) ||
        normalizeWord(v.listName || v.theme).includes(searchQuery) ||
        normalizeWord(v.context).includes(searchQuery)
      );
    }

    if (activeTitle) {
      activeTitle.textContent = state.selectedMySetList === 'all'
        ? 'Tous mes versets personnels'
        : `Liste : ${state.selectedMySetList}`;
    }
    if (activeCountSub) {
      activeCountSub.textContent = `${filteredCards.length} carte${filteredCards.length > 1 ? 's' : ''} enregistrée${filteredCards.length > 1 ? 's' : ''} sur cet appareil`;
    }

    if (!cardsContainer) return;

    if (filteredCards.length === 0) {
      cardsContainer.innerHTML = `
        <div style="background:var(--vb-card-bg); border:1px dashed var(--vb-line); border-radius:var(--vb-radius); padding:2rem 1.4rem; text-align:center; color:var(--vb-muted);">
          <p style="margin:0 0 0.4rem; font-weight:600; color:var(--vb-ink);">Aucune carte dans cette liste pour le moment.</p>
          <p style="margin:0; font-size:0.88rem;">Utilisez le formulaire ci-dessus pour ajouter vos propres versets bibliques ou collez une liste entière !</p>
        </div>
      `;
      return;
    }

    cardsContainer.innerHTML = '';
    filteredCards.forEach(verse => {
      const rec = getVerseRecord(verse.id);
      const srsInfo = SRS_LEVELS[rec.srsBox] || SRS_LEVELS[0];
      const listName = verse.listName || verse.theme || 'Personnel';

      const row = document.createElement('div');
      row.className = 'vb-mycard-row';
      row.innerHTML = `
        <div class="vb-mycard-term">
          <span class="vb-mycard-ref">${escapeHtml(verse.ref)}</span>
          <span class="vb-badge vb-badge-soft">${escapeHtml(listName)}</span>
          <span class="vb-badge vb-badge-srs ${rec.srsBox >= 3 ? 'srs-high' : ''}">SRS ${rec.srsBox}/5 · ${srsInfo.label}</span>
        </div>
        <div class="vb-mycard-def">
          <p class="vb-mycard-text">« ${escapeHtml(verse.text_lsg)} »</p>
          ${verse.context ? `<p class="vb-mycard-note">${escapeHtml(verse.context)}</p>` : ''}
        </div>
        <div class="vb-mycard-actions">
          <button type="button" class="vb-btn vb-btn-primary vb-btn-sm btn-mycard-study">Mémoriser</button>
          <button type="button" class="vb-tool-btn btn-mycard-edit" title="Modifier cette carte">✎ Modifier</button>
          <button type="button" class="vb-tool-btn btn-mycard-del" title="Supprimer cette carte">✕</button>
        </div>
      `;

      row.querySelector('.btn-mycard-study').addEventListener('click', () => {
        loadVerse(verse);
        document.getElementById('tab-graver')?.click();
        window.scrollTo({ top: 240, behavior: 'smooth' });
      });

      row.querySelector('.btn-mycard-edit').addEventListener('click', () => {
        startEditingPersonalCard(verse);
      });

      row.querySelector('.btn-mycard-del').addEventListener('click', () => {
        deleteCustomVerse(verse.id);
      });

      cardsContainer.appendChild(row);
    });
  }

  function buildCustomVerseObject({ id, refVal, listVal, textVal, noteVal }) {
    const parsedMatch = refVal.match(/^(.+?)\s+(\d+)\s*[:.]\s*(\d+)/);
    const cleanList = (listVal || '').trim() || (state.selectedMySetList !== 'all' ? state.selectedMySetList : 'Mes versets');
    return {
      id: id || `custom-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      ref: refVal.trim(),
      book: parsedMatch ? parsedMatch[1].trim() : (refVal.split(/\s+\d/)[0] || 'Personnalisé'),
      chapter: parsedMatch ? Number(parsedMatch[2]) : 1,
      verse: parsedMatch ? Number(parsedMatch[3]) : 1,
      theme: cleanList,
      listName: cleanList,
      text_lsg: textVal.trim(),
      text_pdv: textVal.trim(),
      clues: [
        `Passage issu de votre liste personnelle « ${cleanList} ».`,
        `Livre : ${parsedMatch ? parsedMatch[1].trim() : refVal}.`,
        `Référence commençant par ${refVal.slice(0, 6)}...`
      ],
      context: (noteVal || '').trim() || `Carte personnelle de la liste « ${cleanList} ».`
    };
  }

  function saveOrUpdatePersonalCard() {
    const editId = document.getElementById('qcard-edit-id')?.value.trim();
    const refVal = document.getElementById('qcard-ref-input')?.value.trim();
    const listVal = document.getElementById('qcard-list-input')?.value.trim();
    const textVal = document.getElementById('qcard-text-input')?.value.trim();
    const noteVal = document.getElementById('qcard-note-input')?.value.trim();

    if (!refVal || !textVal) {
      showVerbumAlert("Renseigne la référence biblique (Recto) et le texte du verset (Verso).", "Champs requis");
      return;
    }

    const cardObj = buildCustomVerseObject({
      id: editId || undefined,
      refVal,
      listVal,
      textVal,
      noteVal
    });

    if (cardObj.listName && !state.customLists.includes(cardObj.listName)) {
      state.customLists.push(cardObj.listName);
      saveCustomLists(state.customLists);
    }

    if (editId) {
      state.customVerses = state.customVerses.map(v => v.id === editId ? cardObj : v);
      showVerbumToast(`Carte « ${cardObj.ref} » mise à jour !`, 'success');
    } else {
      state.customVerses = [cardObj, ...state.customVerses];
      showVerbumToast(`Carte « ${cardObj.ref} » ajoutée à la liste « ${cardObj.listName} » !`, 'success');
    }

    try {
      localStorage.setItem('verbum_custom_verses', JSON.stringify(state.customVerses));
    } catch (err) {
      showVerbumAlert("Espace de stockage saturé dans le navigateur.", "Erreur de sauvegarde");
      return;
    }

    cancelEditingPersonalCard();
    populateFilters();
    renderGlobalDeckBar();
    renderMySetsPanel();
    initFlashcards();
    renderBiblioDirectory(document.getElementById('biblio-search')?.value || '');
  }

  function startEditingPersonalCard(verse) {
    if (!verse) return;
    document.getElementById('creator-tab-single')?.click();
    const editIdInp = document.getElementById('qcard-edit-id');
    const refInp = document.getElementById('qcard-ref-input');
    const listInp = document.getElementById('qcard-list-input');
    const textInp = document.getElementById('qcard-text-input');
    const noteInp = document.getElementById('qcard-note-input');
    const saveBtn = document.getElementById('qcard-save-btn');
    const cancelBtn = document.getElementById('qcard-cancel-edit-btn');
    const heading = document.getElementById('creator-form-heading');

    if (editIdInp) editIdInp.value = verse.id;
    if (refInp) refInp.value = verse.ref;
    if (listInp) listInp.value = verse.listName || verse.theme || '';
    if (textInp) textInp.value = verse.text_lsg || '';
    if (noteInp) noteInp.value = verse.context || '';
    if (saveBtn) saveBtn.textContent = '✓ Enregistrer les modifications';
    if (cancelBtn) cancelBtn.hidden = false;
    if (heading) heading.textContent = `✎ Modifier : ${verse.ref}`;

    refInp?.focus();
    refInp?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  function cancelEditingPersonalCard() {
    const editIdInp = document.getElementById('qcard-edit-id');
    const refInp = document.getElementById('qcard-ref-input');
    const textInp = document.getElementById('qcard-text-input');
    const noteInp = document.getElementById('qcard-note-input');
    const saveBtn = document.getElementById('qcard-save-btn');
    const cancelBtn = document.getElementById('qcard-cancel-edit-btn');
    const heading = document.getElementById('creator-form-heading');

    if (editIdInp) editIdInp.value = '';
    if (refInp) refInp.value = '';
    if (textInp) textInp.value = '';
    if (noteInp) noteInp.value = '';
    if (saveBtn) saveBtn.textContent = '+ Enregistrer dans mes cartes';
    if (cancelBtn) cancelBtn.hidden = true;
    if (heading) heading.textContent = '+ Ajouter ou modifier une carte';
  }

  function bulkImportPersonalCards() {
    const raw = (document.getElementById('qcard-bulk-textarea')?.value || '').trim();
    const listVal = (document.getElementById('qcard-bulk-list-input')?.value || '').trim() ||
      (state.selectedMySetList !== 'all' ? state.selectedMySetList : 'Mes versets');

    if (!raw) {
      showVerbumAlert("Collez au moins une ligne contenant la référence et le texte du verset.", "Import vide");
      return;
    }

    const lines = raw.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
    const created = [];

    lines.forEach(line => {
      // Sépare par " - ", " — ", " | ", "\t", ou par le deux-points après la référence (ex: "Jean 3:16 : Car Dieu...")
      let refPart = '';
      let textPart = '';

      const sepMatch = line.match(/^(.+?\d+\s*[:.]\s*\d+(?:\s*[-–]\s*\d+)?)\s*(?:[-–—|\t]|:\s+)\s*(.+)$/);
      if (sepMatch) {
        refPart = sepMatch[1].trim();
        textPart = sepMatch[2].trim();
      } else {
        const dashIdx = line.search(/\s+[-–—|]\s+|\t/);
        if (dashIdx !== -1) {
          const parts = line.split(/\s+[-–—|]\s+|\t/);
          refPart = parts[0].trim();
          textPart = parts.slice(1).join(' - ').trim();
        }
      }

      if (refPart && textPart) {
        textPart = textPart.replace(/^[«"']+\s*|\s*[»"']+$/g, '');
        created.push(buildCustomVerseObject({
          refVal: refPart,
          listVal,
          textVal: textPart,
          noteVal: ''
        }));
      }
    });

    if (created.length === 0) {
      showVerbumAlert("Aucune ligne n'a pu être reconnue. Utilisez le format : Référence - Texte du verset (ex: Jean 11:35 - Jésus pleura.)", "Format non reconnu");
      return;
    }

    if (listVal && !state.customLists.includes(listVal)) {
      state.customLists.push(listVal);
      saveCustomLists(state.customLists);
    }

    state.customVerses = [...created, ...state.customVerses];
    try {
      localStorage.setItem('verbum_custom_verses', JSON.stringify(state.customVerses));
    } catch (e) {
      showVerbumAlert("Espace de stockage saturé.", "Erreur");
      return;
    }

    const bulkArea = document.getElementById('qcard-bulk-textarea');
    if (bulkArea) bulkArea.value = '';
    state.selectedMySetList = listVal;

    populateFilters();
    renderGlobalDeckBar();
    renderMySetsPanel();
    initFlashcards();
    renderBiblioDirectory(document.getElementById('biblio-search')?.value || '');
    showVerbumToast(`${created.length} carte${created.length > 1 ? 's' : ''} importée${created.length > 1 ? 's' : ''} dans « ${listVal} » !`, 'success');
  }

  function createNewCustomList() {
    const inp = document.getElementById('new-list-name-input');
    const name = (inp?.value || '').trim();
    if (!name) {
      showVerbumToast("Entrez un nom pour votre nouvelle liste (ex: Versets du matin).", "warning");
      inp?.focus();
      return;
    }
    if (!state.customLists.includes(name)) {
      state.customLists.push(name);
      saveCustomLists(state.customLists);
    }
    state.selectedMySetList = name;
    const listInp = document.getElementById('qcard-list-input');
    if (listInp) listInp.value = name;
    const bulkListInp = document.getElementById('qcard-bulk-list-input');
    if (bulkListInp) bulkListInp.value = name;
    if (inp) inp.value = '';

    renderGlobalDeckBar();
    renderMySetsPanel();
    showVerbumToast(`Liste « ${name} » créée ! Ajoutez-y vos versets ci-dessous.`, 'success');
  }

  // ==========================================================================
  // 10. Gestionnaires d'Événements
  // ==========================================================================
  function setupEventListeners() {
    // Thème toggle
    const themeBtn = document.getElementById('theme-toggle');
    if (themeBtn) themeBtn.addEventListener('click', toggleTheme);

    // Onglets principaux
    const tabs = document.querySelectorAll('.vb-tab');
    tabs.forEach(tab => {
      tab.addEventListener('click', () => {
        stopAudioPlayback();
        stopVoiceDictation();
        tabs.forEach(t => {
          t.classList.remove('active');
          t.setAttribute('aria-selected', 'false');
          t.tabIndex = -1;
        });
        tab.classList.add('active');
        tab.setAttribute('aria-selected', 'true');
        tab.tabIndex = 0;

        const targetPanelId = tab.getAttribute('aria-controls');
        document.querySelectorAll('.vb-panel').forEach(panel => {
          panel.classList.remove('active');
          panel.hidden = true;
        });
        const targetPanel = document.getElementById(targetPanelId);
        if (targetPanel) {
          targetPanel.classList.add('active');
          targetPanel.hidden = false;
        }
      });
    });

    // Barre Globale de Paquet d'Étude (Global Deck Bar)
    const deckPillsContainer = document.getElementById('global-deck-pills');
    if (deckPillsContainer) {
      deckPillsContainer.addEventListener('click', (e) => {
        const pill = e.target.closest('[data-deck]');
        if (!pill) return;
        setActiveDeck(pill.getAttribute('data-deck'));
      });
    }

    const openMySetsBtn = document.getElementById('open-my-sets-btn');
    if (openMySetsBtn) {
      openMySetsBtn.addEventListener('click', () => {
        document.getElementById('tab-my-sets')?.click();
        document.getElementById('qcard-ref-input')?.focus();
      });
    }

    // Mode Cartes Flash 3D (Quizlet)
    const fcCard = document.getElementById('fc-card');
    if (fcCard) {
      fcCard.addEventListener('click', (e) => {
        if (e.target.closest('button')) return;
        flipFlashcard();
      });
      fcCard.addEventListener('keydown', (e) => {
        if (e.key === ' ' || e.key === 'Enter') {
          e.preventDefault();
          flipFlashcard();
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          markFlashcard(true);
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          markFlashcard(false);
        }
      });
    }

    document.getElementById('fc-flip-dir-btn')?.addEventListener('click', () => {
      state.fcFrontIsRef = !state.fcFrontIsRef;
      renderFlashcard();
    });

    document.getElementById('fc-shuffle-btn')?.addEventListener('click', () => {
      state.fcPool = [...state.fcPool].sort(() => 0.5 - Math.random());
      state.fcIndex = 0;
      renderFlashcard();
      showVerbumToast("Cartes mélangées !", "info");
    });

    document.getElementById('fc-audio-btn')?.addEventListener('click', (e) => {
      e.stopPropagation();
      const verse = state.fcPool[state.fcIndex];
      if (verse) {
        state.currentVerse = verse;
        speakCurrentVerse();
      }
    });

    document.getElementById('fc-fav-btn')?.addEventListener('click', (e) => {
      e.stopPropagation();
      const verse = state.fcPool[state.fcIndex];
      if (verse) toggleFavoriteVerse(verse.id);
    });

    document.getElementById('fc-prev-btn')?.addEventListener('click', () => {
      if (state.fcIndex > 0) {
        state.fcIndex--;
        renderFlashcard();
      }
    });

    document.getElementById('fc-next-btn')?.addEventListener('click', () => {
      if (state.fcIndex < state.fcPool.length - 1) {
        state.fcIndex++;
        renderFlashcard();
      } else {
        showFlashcardComplete();
      }
    });

    document.getElementById('fc-mark-review-btn')?.addEventListener('click', () => markFlashcard(false));
    document.getElementById('fc-mark-known-btn')?.addEventListener('click', () => markFlashcard(true));

    document.getElementById('fc-to-graver-btn')?.addEventListener('click', () => {
      const verse = state.fcPool[state.fcIndex];
      if (verse) loadVerse(verse);
      document.getElementById('tab-graver')?.click();
    });

    document.getElementById('fc-retry-missed-btn')?.addEventListener('click', () => {
      const missedPool = getAllVerses().filter(v => state.fcReviewIds.includes(v.id));
      if (missedPool.length > 0) {
        initFlashcards(missedPool);
      } else {
        initFlashcards();
      }
    });

    document.getElementById('fc-restart-all-btn')?.addEventListener('click', () => {
      initFlashcards();
    });

    // Studio « Mes Listes & Versets » (Panel My Sets)
    document.getElementById('create-list-btn')?.addEventListener('click', createNewCustomList);
    document.getElementById('new-list-name-input')?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        createNewCustomList();
      }
    });

    document.getElementById('my-lists-chips')?.addEventListener('click', (e) => {
      const chip = e.target.closest('[data-myset-list]');
      if (!chip) return;
      state.selectedMySetList = chip.getAttribute('data-myset-list') || 'all';
      renderMySetsPanel();
    });

    function getSelectedMySetDeckKey() {
      if (state.selectedMySetList === 'all') return 'custom';
      return `list:${state.selectedMySetList}`;
    }

    document.getElementById('study-list-flashcards-btn')?.addEventListener('click', () => {
      if (state.customVerses.length === 0) {
        showVerbumAlert("Ajoutez d'abord au moins un verset personnel ci-dessous pour lancer les Cartes Flash.", "Liste vide");
        return;
      }
      setActiveDeck(getSelectedMySetDeckKey());
      document.getElementById('tab-flashcards')?.click();
    });

    document.getElementById('study-list-graver-btn')?.addEventListener('click', () => {
      if (state.customVerses.length === 0) {
        showVerbumAlert("Ajoutez d'abord au moins un verset personnel ci-dessous pour lancer la mémorisation.", "Liste vide");
        return;
      }
      setActiveDeck(getSelectedMySetDeckKey());
      document.getElementById('tab-graver')?.click();
    });

    document.getElementById('study-list-quiz-btn')?.addEventListener('click', () => {
      if (state.customVerses.length === 0) {
        showVerbumAlert("Ajoutez d'abord au moins un verset personnel ci-dessous pour lancer le Quiz.", "Liste vide");
        return;
      }
      setActiveDeck(getSelectedMySetDeckKey());
      document.getElementById('tab-quiz')?.click();
    });

    document.querySelectorAll('[data-creator-mode]').forEach(tabBtn => {
      tabBtn.addEventListener('click', () => {
        document.querySelectorAll('[data-creator-mode]').forEach(b => b.classList.remove('active'));
        tabBtn.classList.add('active');
        const mode = tabBtn.getAttribute('data-creator-mode');
        const singlePane = document.getElementById('creator-single-pane');
        const bulkPane = document.getElementById('creator-bulk-pane');
        if (singlePane) singlePane.hidden = mode !== 'single';
        if (bulkPane) bulkPane.hidden = mode !== 'bulk';
      });
    });

    document.getElementById('qcard-save-btn')?.addEventListener('click', saveOrUpdatePersonalCard);
    document.getElementById('qcard-cancel-edit-btn')?.addEventListener('click', cancelEditingPersonalCard);
    document.getElementById('qcard-bulk-import-btn')?.addEventListener('click', bulkImportPersonalCards);

    document.getElementById('mycards-search-input')?.addEventListener('input', () => {
      renderMySetsPanel();
    });

    document.getElementById('mysets-export-btn')?.addEventListener('click', exportVerbumData);
    document.getElementById('mysets-import-btn')?.addEventListener('click', () => {
      document.getElementById('biblio-import-input')?.click();
    });

    // Filtres mode Graver
    const bookSel = document.getElementById('graver-book-select');
    const themeSel = document.getElementById('graver-theme-select');
    const verSel = document.getElementById('graver-version-select');
    const randBtn = document.getElementById('graver-random-btn');
    const dueBtn = document.getElementById('graver-due-btn');
    const ribbonDueWrap = document.getElementById('ribbon-due-wrap');

    function getFilteredVerses() {
      const bVal = bookSel ? bookSel.value : 'all';
      const tVal = themeSel ? themeSel.value : 'all';
      const basePool = getDeckVersesByKey(state.activeDeck);
      return basePool.filter(v => {
        const bOk = bVal === 'all' || v.book === bVal;
        const tOk = tVal === 'all' || v.theme === tVal;
        return bOk && tOk;
      });
    }

    function navigateGraverDeck(stepDelta) {
      const pool = getFilteredVerses();
      const list = pool.length > 0 ? pool : getDeckVersesByKey(state.activeDeck);
      if (list.length === 0) return;
      const curIdx = list.findIndex(v => v.id === state.currentVerse?.id);
      const nextIdx = ((curIdx >= 0 ? curIdx : 0) + stepDelta + list.length) % list.length;
      loadVerse(list[nextIdx]);
    }

    document.getElementById('graver-prev-btn')?.addEventListener('click', () => navigateGraverDeck(-1));
    document.getElementById('graver-next-top-btn')?.addEventListener('click', () => navigateGraverDeck(1));

    function applyVerseFilter() {
      const available = getFilteredVerses();
      if (available.length > 0) {
        loadVerse(available[0]);
      } else {
        const bVal = bookSel ? bookSel.value : 'all';
        const message = bVal !== 'all'
          ? `Aucun passage intégré pour ${bVal} dans ce paquet. Tu peux ajouter ton propre texte dans « Mes Listes ».`
          : 'Aucun passage ne correspond à ce filtre.';
        showVerbumToast(message, 'warning');
      }
    }

    if (bookSel) bookSel.addEventListener('change', applyVerseFilter);
    if (themeSel) themeSel.addEventListener('change', applyVerseFilter);
    if (verSel) {
      verSel.addEventListener('change', (e) => {
        state.currentVersion = e.target.value;
        loadVerse(state.currentVerse);
        renderFlashcard();
      });
    }

    if (randBtn) {
      randBtn.addEventListener('click', () => {
        const available = getFilteredVerses();
        if (available.length === 0) {
          showVerbumToast("Aucun passage disponible avec ce filtre.", 'warning');
          return;
        }
        const others = available.filter(v => v.id !== state.currentVerse?.id);
        const pool = others.length > 0 ? others : available;
        const chosen = pool[Math.floor(Math.random() * pool.length)];
        loadVerse(chosen);
      });
    }

    function triggerDueReviewSession() {
      const dueList = getDueVerses();
      if (dueList.length === 0) {
        showVerbumToast("Aucun verset n'est arrivé à échéance de révision SRS ! Pratiquez un nouveau verset.", "info");
        return;
      }
      state.activeDeck = 'due';
      renderGlobalDeckBar();
      const nextDue = dueList.find(v => v.id !== state.currentVerse?.id) || dueList[0];
      loadVerse(nextDue);
      setAssistMode('blank');
      document.getElementById('tab-graver')?.click();
      showVerbumToast(`Révision SRS (${dueList.length} à revoir) : restituez ${nextDue.ref} sans aide.`, "info");
    }

    if (dueBtn) dueBtn.addEventListener('click', triggerDueReviewSession);
    if (ribbonDueWrap) {
      ribbonDueWrap.addEventListener('click', triggerDueReviewSession);
      ribbonDueWrap.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          triggerDueReviewSession();
        }
      });
    }

    // Parcours 4 étapes (Niveaux d'assistance)
    const pills = document.querySelectorAll('.vb-assistance-levels .vb-pill');
    pills.forEach(pill => {
      pill.addEventListener('click', () => {
        setAssistMode(pill.dataset.assist);
      });
    });

    // Sous-options : Densité Texte à trous (30%, 50%, 75%)
    document.querySelectorAll('[data-cloze-ratio]').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('[data-cloze-ratio]').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        state.clozeRatio = parseFloat(btn.getAttribute('data-cloze-ratio')) || 0.5;
        updatePromptDisplay();
      });
    });

    // Clic sur un mot masqué dans le texte à trous pour le révéler
    const promptContainer = document.getElementById('verse-prompt-text');
    if (promptContainer) {
      promptContainer.addEventListener('click', (e) => {
        const hole = e.target.closest('.cloze-hole');
        if (hole) {
          hole.classList.toggle('revealed');
        }
      });
      promptContainer.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          const hole = e.target.closest('.cloze-hole');
          if (hole) {
            e.preventDefault();
            hole.classList.toggle('revealed');
          }
        }
      });
    }

    // Sous-options : Premières lettres (Indice visuel vs Frappe des initiales)
    document.querySelectorAll('[data-fl-mode]').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('[data-fl-mode]').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        state.firstLetterMode = btn.getAttribute('data-fl-mode') || 'hint';
        updatePromptDisplay();
        if (state.firstLetterMode === 'interactive') {
          document.getElementById('initial-hidden-input')?.focus();
        }
      });
    });

    // Zone de frappe des initiales (Étape 3 interactive)
    const initialInp = document.getElementById('initial-hidden-input');
    if (initialInp) {
      initialInp.addEventListener('input', (e) => {
        const val = e.target.value;
        if (val) {
          const lastChar = val.slice(-1);
          e.target.value = '';
          handleInitialLetterKey(lastChar);
        }
      });
    }

    const initialHintBtn = document.getElementById('initial-hint-btn');
    if (initialHintBtn) {
      initialHintBtn.addEventListener('click', () => {
        if (state.initialCursor < state.initialTokens.length) {
          const tok = state.initialTokens[state.initialCursor];
          const firstChar = (tok.norm || '').charAt(0);
          if (firstChar) handleInitialLetterKey(firstChar);
        }
      });
    }

    const initialResetBtn = document.getElementById('initial-reset-btn');
    if (initialResetBtn) {
      initialResetBtn.addEventListener('click', () => {
        initInteractiveInitialTrainer(getCanonicalText());
        document.getElementById('initial-hidden-input')?.focus();
      });
    }

    // Découpage en segments
    const segToggleBtn = document.getElementById('segment-toggle-btn');
    if (segToggleBtn) {
      segToggleBtn.addEventListener('click', () => {
        state.segmentMode = !state.segmentMode;
        state.currentSegmentIndex = state.segmentMode ? 0 : -1;
        updateVerseMetaAndJourneyUI();
        updatePromptDisplay();
      });
    }

    const segPillsContainer = document.getElementById('segment-pills-container');
    if (segPillsContainer) {
      segPillsContainer.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-seg-idx]');
        if (!btn) return;
        state.currentSegmentIndex = parseInt(btn.getAttribute('data-seg-idx'), 10);
        updateVerseMetaAndJourneyUI();
        updatePromptDisplay();
      });
    }

    // Zone de saisie principale
    const textarea = document.getElementById('practice-input');
    if (textarea) {
      textarea.addEventListener('input', () => { state.practiceRecorded = false; updateCounters(); });
      textarea.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
          e.preventDefault();
          analyzeTyping();
        }
      });
    }

    // Actions typing & Dictée vocale
    const analyzeBtn = document.getElementById('analyze-btn');
    if (analyzeBtn) analyzeBtn.addEventListener('click', analyzeTyping);

    const voiceBtn = document.getElementById('voice-dictation-btn');
    if (voiceBtn) voiceBtn.addEventListener('click', toggleVoiceDictation);

    const clearBtn = document.getElementById('clear-input-btn');
    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        if (textarea) {
          textarea.value = '';
          updateCounters();
          textarea.focus();
        }
      });
    }

    const showSolBtn = document.getElementById('show-solution-btn');
    if (showSolBtn) {
      showSolBtn.addEventListener('click', () => {
        setAssistMode('open');
      });
    }

    // Favori, Audio, Boucle, Vitesse & Copier
    const favBtn = document.getElementById('verse-fav-btn');
    if (favBtn) {
      favBtn.addEventListener('click', () => {
        if (state.currentVerse) toggleFavoriteVerse(state.currentVerse.id);
      });
    }

    const speakBtn = document.getElementById('audio-speak-btn');
    if (speakBtn) speakBtn.addEventListener('click', speakCurrentVerse);

    const loopBtn = document.getElementById('audio-loop-btn');
    if (loopBtn) loopBtn.addEventListener('click', toggleAudioLoop);

    const rateBtn = document.getElementById('audio-rate-btn');
    if (rateBtn) rateBtn.addEventListener('click', cycleAudioRate);

    const copyBtn = document.getElementById('copy-ref-btn');
    if (copyBtn) {
      copyBtn.addEventListener('click', () => {
        const full = `${state.currentVerse.ref} : « ${getFullVerseText()} »`;
        navigator.clipboard.writeText(full).then(() => {
          const orig = copyBtn.innerHTML;
          copyBtn.innerHTML = '<span>✓</span> Copié !';
          setTimeout(() => copyBtn.innerHTML = orig, 1800);
        });
      });
    }

    // Next verse / retry CTA
    const nextVBtn = document.getElementById('next-verse-btn');
    if (nextVBtn) {
      nextVBtn.addEventListener('click', () => {
        navigateGraverDeck(1);
        window.scrollTo({ top: 240, behavior: 'smooth' });
      });
    }

    const retryVBtn = document.getElementById('retry-verse-btn');
    if (retryVBtn) {
      retryVBtn.addEventListener('click', () => {
        loadVerse(state.currentVerse);
        window.scrollTo({ top: 320, behavior: 'smooth' });
      });
    }

    // Verset personnalisé rapide (dans le panneau Mémoriser)
    const customToggleBtn = document.getElementById('graver-custom-toggle-btn');
    const customBox = document.getElementById('custom-verse-box');
    const customApplyBtn = document.getElementById('custom-apply-btn');
    const customCancelBtn = document.getElementById('custom-cancel-btn');

    if (customToggleBtn && customBox) {
      customToggleBtn.addEventListener('click', () => {
        customBox.hidden = !customBox.hidden;
      });
    }
    if (customCancelBtn && customBox) {
      customCancelBtn.addEventListener('click', () => {
        customBox.hidden = true;
      });
    }
    if (customApplyBtn) {
      customApplyBtn.addEventListener('click', () => {
        const refVal = document.getElementById('custom-ref-input')?.value.trim();
        const themeVal = document.getElementById('custom-theme-input')?.value.trim();
        const textVal = document.getElementById('custom-text-input')?.value.trim();
        const ctxVal = document.getElementById('custom-context-input')?.value.trim();
        if (!refVal || !textVal) {
          showVerbumAlert("Renseigne la référence et le texte à mémoriser.", "Champs obligatoires");
          return;
        }
        if (refVal.length > 120 || textVal.length > 3000) {
          showVerbumAlert("La référence est limitée à 120 caractères et le texte à 3 000 caractères.", "Texte trop long");
          return;
        }
        const customVerse = buildCustomVerseObject({
          refVal,
          listVal: themeVal || 'Mes versets',
          textVal,
          noteVal: ctxVal
        });
        if (customVerse.listName && !state.customLists.includes(customVerse.listName)) {
          state.customLists.push(customVerse.listName);
          saveCustomLists(state.customLists);
        }
        const updatedCustomVerses = [customVerse, ...state.customVerses];
        try {
          localStorage.setItem('verbum_custom_verses', JSON.stringify(updatedCustomVerses));
        } catch (error) {
          showVerbumAlert("Le navigateur ne peut pas enregistrer ce passage. Libère un peu d’espace de stockage, puis réessaie.", "Enregistrement impossible");
          return;
        }
        state.customVerses = updatedCustomVerses;
        populateFilters();
        renderGlobalDeckBar();
        renderMySetsPanel();
        initFlashcards();
        loadVerse(customVerse);
        renderBiblioDirectory(document.getElementById('biblio-search')?.value || '');
        customBox.hidden = true;
        showVerbumToast(`« ${refVal} » a été enregistré dans vos cartes !`, 'success');
      });
    }

    // Détective Mode Listeners
    const clueBtn = document.getElementById('detective-clue-btn');
    if (clueBtn) clueBtn.addEventListener('click', unlockDetectiveClue);

    const detectiveValBtn = document.getElementById('detective-validate-btn');
    if (detectiveValBtn) detectiveValBtn.addEventListener('click', validateDetectiveGuess);

    const detectiveGiveupBtn = document.getElementById('detective-giveup-btn');
    if (detectiveGiveupBtn) detectiveGiveupBtn.addEventListener('click', giveUpDetective);

    const detectiveNextBtn = document.getElementById('detective-next-btn');
    if (detectiveNextBtn) detectiveNextBtn.addEventListener('click', pickDetectiveVerse);

    const dirInp = document.getElementById('detective-direct-input');
    if (dirInp) {
      dirInp.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          validateDetectiveGuess();
        }
      });
    }

    // Flash Quiz Listeners
    const quizNextBtn = document.getElementById('quiz-next-btn');
    if (quizNextBtn) {
      quizNextBtn.addEventListener('click', () => {
        state.quizIndex++;
        renderQuizQuestion();
      });
    }

    const quizRestartBtn = document.getElementById('quiz-restart-btn');
    if (quizRestartBtn) quizRestartBtn.addEventListener('click', initQuiz);

    // Bibliothèque : recherche, filtres SRS et Import/Export JSON
    const biblioSearch = document.getElementById('biblio-search');
    if (biblioSearch) {
      biblioSearch.addEventListener('input', (e) => {
        renderBiblioDirectory(e.target.value);
      });
    }

    const reviewToggle = document.getElementById('biblio-review-toggle');
    if (reviewToggle) {
      reviewToggle.addEventListener('click', () => {
        state.reviewMode = !state.reviewMode;
        state.biblioFilter = state.reviewMode ? 'due' : 'all';
        renderBiblioDirectory(biblioSearch?.value || '');
      });
    }

    document.querySelectorAll('.vb-biblio-filters .vb-pill').forEach(btn => {
      btn.addEventListener('click', () => {
        const f = btn.dataset.biblioFilter || 'all';
        state.biblioFilter = f;
        state.reviewMode = (f === 'due');
        renderBiblioDirectory(biblioSearch?.value || '');
      });
    });

    const exportBtn = document.getElementById('biblio-export-btn');
    if (exportBtn) exportBtn.addEventListener('click', exportVerbumData);

    const importBtn = document.getElementById('biblio-import-btn');
    const importInp = document.getElementById('biblio-import-input');
    if (importBtn && importInp) {
      importBtn.addEventListener('click', () => importInp.click());
      importInp.addEventListener('change', (e) => {
        const file = e.target.files?.[0];
        if (file) importVerbumData(file);
        importInp.value = '';
      });
    }

    // Fermeture automatique des sélecteurs personnalisés au clic extérieur ou touche Échap
    document.addEventListener('click', (e) => {
      if (!e.target.closest('.vb-custom-select')) {
        closeAllCustomSelects();
      }
      if (!e.target.closest('.vb-autocomplete-wrapper')) {
        const dDrop = document.getElementById('detective-book-dropdown');
        if (dDrop) dDrop.hidden = true;
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeAllCustomSelects();
        const dDrop = document.getElementById('detective-book-dropdown');
        if (dDrop) dDrop.hidden = true;
      }
    });
  }

  function setupKeyboardNavigation() {
    const tabList = document.querySelector('.vb-tabs-wrapper');
    if (!tabList) return;
    const tabs = Array.from(tabList.querySelectorAll('.vb-tab'));

    tabList.addEventListener('keydown', (e) => {
      const curIndex = tabs.indexOf(document.activeElement);
      if (curIndex === -1) return;

      let nextIndex = null;
      if (e.key === 'ArrowRight') {
        nextIndex = (curIndex + 1) % tabs.length;
      } else if (e.key === 'ArrowLeft') {
        nextIndex = (curIndex - 1 + tabs.length) % tabs.length;
      }

      if (nextIndex !== null) {
        e.preventDefault();
        tabs[nextIndex].focus();
        tabs[nextIndex].click();
      }
    });
  }

  function escapeHtml(str) {
    if (!str) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // Démarrage
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
