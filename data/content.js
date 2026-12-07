// =============================================================================
// Wazzzhay — contenu pédagogique : arménien OCCIDENTAL (diaspora de France)
// Orthographe classique (mesropienne), phonétique adaptée au lecteur français.
//
// Conventions de la phonétique :
//   ë  = « e » très court, comme le e de « petit »  (lettre ը)
//   k' t' p' ts' = consonnes aspirées (souffle d'air après)
//   gh = r grasseyé du fond de la gorge (ղ)        kh = « j » espagnol / ch allemand (խ)
//   r (ռ) = r roulé                                 ou = comme « ou » de « loup »
//   é = é fermé    è = è ouvert    tch = « tch » de « tchèque »    dj = « dj » de « djinn »
//
// Chaque item : id unique · hy (écriture) · ph (phonétique) · fr (français)
//               alt (autres réponses acceptées) · lit (traduction littérale) · tip (astuce)
// Un natif peut corriger le contenu en modifiant CE SEUL fichier.
// =============================================================================

export const ALPHABET = [
  { hy: "Ա ա", name: "ayp",   ph: "a",   fr: "a — comme dans « papa »" },
  { hy: "Բ բ", name: "pen",   ph: "p",   fr: "p — attention : se dit « p » en occidental !" },
  { hy: "Գ գ", name: "kim",   ph: "k",   fr: "k — comme « cadeau »" },
  { hy: "Դ դ", name: "ta",    ph: "t",   fr: "t — comme « table »" },
  { hy: "Ե ե", name: "yetch", ph: "é / yé", fr: "é — « yé » en début de mot" },
  { hy: "Զ զ", name: "za",    ph: "z",   fr: "z — comme « zéro »" },
  { hy: "Է է", name: "é",     ph: "è",   fr: "è — comme « père »" },
  { hy: "Ը ը", name: "ët",    ph: "ë",   fr: "e très court, comme « petit »" },
  { hy: "Թ թ", name: "to",    ph: "t'",  fr: "t aspiré — souffle après le t" },
  { hy: "Ժ ժ", name: "jé",    ph: "j",   fr: "j — comme « jour »" },
  { hy: "Ի ի", name: "ini",   ph: "i",   fr: "i — comme « midi »" },
  { hy: "Լ լ", name: "liun",  ph: "l",   fr: "l — comme « lune »" },
  { hy: "Խ խ", name: "khé",   ph: "kh",  fr: "kh — le « j » espagnol de Juan" },
  { hy: "Ծ ծ", name: "dza",   ph: "dz",  fr: "dz — comme « adzuki »" },
  { hy: "Կ կ", name: "guen",  ph: "g",   fr: "g dur — comme « gare »" },
  { hy: "Հ հ", name: "ho",    ph: "h",   fr: "h aspiré — soufflé, comme en anglais « hello »" },
  { hy: "Ձ ձ", name: "tsa",   ph: "ts",  fr: "ts — comme « tsar »" },
  { hy: "Ղ ղ", name: "ghad",  ph: "gh",  fr: "r grasseyé du fond de la gorge" },
  { hy: "Ճ ճ", name: "djé",   ph: "dj",  fr: "dj — comme « djinn »" },
  { hy: "Մ մ", name: "men",   ph: "m",   fr: "m — comme « maman »" },
  { hy: "Յ յ", name: "hi",    ph: "h / y", fr: "h au début, y ailleurs" },
  { hy: "Ն ն", name: "nou",   ph: "n",   fr: "n — comme « nous »" },
  { hy: "Շ շ", name: "cha",   ph: "ch",  fr: "ch — comme « chat »" },
  { hy: "Ո ո", name: "vo",    ph: "o / vo", fr: "o — « vo » en début de mot" },
  { hy: "Չ չ", name: "tcha",  ph: "tch'", fr: "tch aspiré" },
  { hy: "Պ պ", name: "bé",    ph: "b",   fr: "b — attention : se dit « b » en occidental !" },
  { hy: "Ջ ջ", name: "tché",  ph: "tch", fr: "tch — comme « tchèque »" },
  { hy: "Ռ ռ", name: "ra",    ph: "r",   fr: "r roulé, bien appuyé" },
  { hy: "Ս ս", name: "sé",    ph: "s",   fr: "s — comme « sel »" },
  { hy: "Վ վ", name: "vév",   ph: "v",   fr: "v — comme « vie »" },
  { hy: "Տ տ", name: "diun",  ph: "d",   fr: "d — attention : se dit « d » en occidental !" },
  { hy: "Ր ր", name: "ré",    ph: "r",   fr: "r léger, à peine roulé" },
  { hy: "Ց ց", name: "tso",   ph: "ts'", fr: "ts aspiré" },
  { hy: "Ւ ւ", name: "hiun",  ph: "v / u", fr: "v, ou « ou » dans le groupe ու" },
  { hy: "Փ փ", name: "piur",  ph: "p'",  fr: "p aspiré — souffle après le p" },
  { hy: "Ք ք", name: "k'é",   ph: "k'",  fr: "k aspiré — souffle après le k" },
  { hy: "Օ օ", name: "o",     ph: "o",   fr: "o — comme « dos »" },
  { hy: "Ֆ ֆ", name: "fé",    ph: "f",   fr: "f — comme « fête »" },
  { hy: "ՈՒ ու", name: "ou",  ph: "ou",  fr: "ou — comme « loup » (lettre double)" },
  { hy: "և",     name: "yév", ph: "yév", fr: "« et » — ligature très courante" }
];

export const UNITS = [
  // ===========================================================================
  {
    id: "u1", num: 1, title: "Bonjour", hy: "Բարեւ", emoji: "👋",
    intro: "Les tout premiers mots : saluer, dire merci, demander comment ça va.",
    lessons: [
      {
        id: "u1l1", title: "Saluer",
        items: [
          { id: "parev",      hy: "Բարեւ",          ph: "parev",         fr: "Bonjour", alt: ["salut"], tip: "Le mot le plus utile de tous. En occidental on dit « parev », pas « barev »." },
          { id: "parev-tsez", hy: "Բարեւ ձեզ",      ph: "parev tsez",    fr: "Bonjour (à vous)", alt: ["bonjour a vous", "bonjour vous"], tip: "La version polie, avec « ձեզ » = à vous." },
          { id: "pari-louys", hy: "Բարի լոյս",      ph: "pari louys",    fr: "Bonjour (le matin)", alt: ["bon matin", "bonne matinee"], lit: "bonne lumière" },
          { id: "pari-irigoun", hy: "Բարի իրիկուն", ph: "pari irigoun",  fr: "Bonsoir", lit: "bon soir" },
          { id: "pari-kicher", hy: "Բարի գիշեր",    ph: "pari kicher",   fr: "Bonne nuit" },
          { id: "tsdesoutioun", hy: "Ցտեսութիւն",   ph: "tsëdesoutioun", fr: "Au revoir", alt: ["a bientot"] },
          { id: "mintchev-hedo", hy: "Մինչեւ յետոյ", ph: "mintchev hedo", fr: "À plus tard", alt: ["a plus", "a tout a l heure"] }
        ]
      },
      {
        id: "u1l2", title: "Oui, non, merci",
        items: [
          { id: "ayo",   hy: "Այո",             ph: "ayo",              fr: "Oui" },
          { id: "votch", hy: "Ոչ",              ph: "votch",            fr: "Non" },
          { id: "chnorhagal", hy: "Շնորհակալ եմ", ph: "chnorhagal em",  fr: "Merci", lit: "je suis reconnaissant", tip: "Le « merci » soigné. À l'oral, beaucoup disent simplement « mersi » — venu du français !" },
          { id: "chad-chnorhagal", hy: "Շատ շնորհակալ եմ", ph: "chad chnorhagal em", fr: "Merci beaucoup" },
          { id: "mersi", hy: "Մերսի",           ph: "mersi",            fr: "Merci (familier)" },
          { id: "hadjoykov", hy: "Հաճոյքով",    ph: "hadjouyk'ov",      fr: "Avec plaisir", alt: ["je t en prie", "de rien"] },
          { id: "neré", hy: "Ներէ՛",            ph: "néré",             fr: "Pardon", alt: ["excuse moi", "excusez moi"] },
          { id: "khentrem", hy: "Խնդրեմ",       ph: "khëntrem",         fr: "Je vous en prie", alt: ["s il vous plait", "de rien"] },
          { id: "hadjis", hy: "Հաճիս",          ph: "hadjis",           fr: "S'il te plaît", alt: ["s il vous plait", "stp"] }
        ]
      },
      {
        id: "u1l3", title: "Comment ça va ?",
        items: [
          { id: "intchbes-es", hy: "Ինչպէ՞ս ես", ph: "intchbès es",     fr: "Comment vas-tu ?", alt: ["comment ca va", "ca va"] },
          { id: "intchbes-ek", hy: "Ինչպէ՞ս էք", ph: "intchbès èk'",    fr: "Comment allez-vous ?" },
          { id: "lav-em",      hy: "Լաւ եմ",     ph: "lav em",          fr: "Je vais bien", alt: ["ca va bien", "je suis bien"] },
          { id: "chad-lav-em", hy: "Շատ լաւ եմ", ph: "chad lav em",     fr: "Je vais très bien" },
          { id: "toun-intchbes", hy: "Դուն ինչպէ՞ս ես", ph: "toun intchbès es", fr: "Et toi, comment vas-tu ?" },
          { id: "vonts-es", hy: "Ո՞նց ես",      ph: "vonts es",         fr: "Ça va ? (très familier)", alt: ["ca va", "comment ca va"] }
        ]
      }
    ]
  },

  // ===========================================================================
  {
    id: "u2", num: 2, title: "Se présenter", hy: "Ծանօթանանք", emoji: "🤝",
    intro: "Dire son nom, d'où on vient, et avouer qu'on débute en arménien.",
    lessons: [
      {
        id: "u2l1", title: "Mon nom",
        items: [
          { id: "anouns-e", hy: "Անունս … է",      ph: "anouns … è",     fr: "Je m'appelle …", lit: "mon nom est …" },
          { id: "anount-intch", hy: "Անունդ ի՞նչ է", ph: "anount intch è", fr: "Comment t'appelles-tu ?", alt: ["quel est ton nom", "c est quoi ton nom"] },
          { id: "ourakh-dzanotanalou", hy: "Ուրախ եմ ծանօթանալու", ph: "ourakh em dzanotanalou", fr: "Enchanté", alt: ["ravi de te connaitre", "enchantee"] },
          { id: "yes",    hy: "Ես",    ph: "yes",    fr: "Je, moi" },
          { id: "toun",   hy: "Դուն",  ph: "toun",   fr: "Tu, toi" },
          { id: "an",     hy: "Ան",    ph: "an",     fr: "Il, elle" },
          { id: "menk",   hy: "Մենք",  ph: "menk'",  fr: "Nous" },
          { id: "touk",   hy: "Դուք",  ph: "touk'",  fr: "Vous" },
          { id: "anonk",  hy: "Անոնք", ph: "anonk'", fr: "Ils, elles" }
        ]
      },
      {
        id: "u2l2", title: "D'où viens-tu ?",
        items: [
          { id: "ourgue-es", hy: "Ուրկէ՞ ես",   ph: "ourguè es",    fr: "D'où viens-tu ?", alt: ["d ou es tu", "tu viens d ou"] },
          { id: "fransatsi-em", hy: "Ֆրանսացի եմ", ph: "fransatsi em", fr: "Je suis français", alt: ["je suis francaise"] },
          { id: "hay-em", hy: "Հայ եմ",         ph: "hay em",       fr: "Je suis arménien", alt: ["je suis armenienne"] },
          { id: "parizen-em", hy: "Փարիզէն եմ", ph: "p'arizèn em",  fr: "Je viens de Paris", alt: ["je suis de paris"] },
          { id: "fransayen-em", hy: "Ֆրանսայէն եմ", ph: "fransayèn em", fr: "Je viens de France", alt: ["je suis de france"] },
          { id: "kani-daregan", hy: "Քանի՞ տարեկան ես", ph: "k'ani daregan es", fr: "Quel âge as-tu ?" },
          { id: "yeresoun-daregan", hy: "Երեսուն տարեկան եմ", ph: "yeresoun daregan em", fr: "J'ai trente ans" }
        ]
      },
      {
        id: "u2l3", title: "Je débute en arménien",
        items: [
          { id: "hayeren-khosis", hy: "Հայերէն կը խօսի՞ս", ph: "hayerèn gë khosis", fr: "Tu parles arménien ?" },
          { id: "kitch-me", hy: "Քիչ մը",        ph: "k'itch më",       fr: "Un peu" },
          { id: "kitch-khosim", hy: "Քիչ մը հայերէն կը խօսիմ", ph: "k'itch më hayerèn gë khosim", fr: "Je parle un peu arménien" },
          { id: "tchem-hasgnar", hy: "Չեմ հասկնար", ph: "tchem hasgënar", fr: "Je ne comprends pas" },
          { id: "tantagh-khosé", hy: "Դանդաղ խօսէ՛, հաճիս", ph: "tantagh khosè, hadjis", fr: "Parle lentement, s'il te plaît" },
          { id: "gergin-ese", hy: "Կրկին ըսէ՛",   ph: "gërguin ësè",    fr: "Répète", alt: ["dis le encore", "repete s il te plait"] },
          { id: "intch-gë-nchanague", hy: "Ի՞նչ կը նշանակէ", ph: "intch gë nëchanaguè", fr: "Qu'est-ce que ça veut dire ?" },
          { id: "hayeren-sorvim", hy: "Հայերէն կը սորվիմ", ph: "hayerèn gë sorvim", fr: "J'apprends l'arménien" }
        ]
      }
    ]
  },

  // ===========================================================================
  {
    id: "u3", num: 3, title: "L'alphabet", hy: "Այբուբեն", emoji: "🔤",
    intro: "38 lettres inventées en 405 par Mesrob Machtots. On les voit par petits paquets.",
    alphabet: true,
    lessons: [
      { id: "u3l1", title: "Lettres 1 à 10",  range: [0, 10] },
      { id: "u3l2", title: "Lettres 11 à 20", range: [10, 20] },
      { id: "u3l3", title: "Lettres 21 à 30", range: [20, 30] },
      { id: "u3l4", title: "Lettres 31 à 40", range: [30, 40] }
    ]
  },

  // ===========================================================================
  {
    id: "u4", num: 4, title: "Les chiffres", hy: "Թիւերը", emoji: "🔢",
    intro: "Compter, donner son âge, commander deux cafés.",
    lessons: [
      {
        id: "u4l1", title: "De 1 à 10",
        items: [
          { id: "n1",  hy: "մէկ",    ph: "mèg",     fr: "un", alt: ["1"] },
          { id: "n2",  hy: "երկու",  ph: "yergou",  fr: "deux", alt: ["2"] },
          { id: "n3",  hy: "երեք",   ph: "yerek'",  fr: "trois", alt: ["3"] },
          { id: "n4",  hy: "չորս",   ph: "tchors",  fr: "quatre", alt: ["4"] },
          { id: "n5",  hy: "հինգ",   ph: "hink",    fr: "cinq", alt: ["5"] },
          { id: "n6",  hy: "վեց",    ph: "vets'",   fr: "six", alt: ["6"] },
          { id: "n7",  hy: "եօթը",   ph: "yot'ë",   fr: "sept", alt: ["7"] },
          { id: "n8",  hy: "ութ",    ph: "out'",    fr: "huit", alt: ["8"] },
          { id: "n9",  hy: "ինը",    ph: "inë",     fr: "neuf", alt: ["9"] },
          { id: "n10", hy: "տասը",   ph: "dasë",    fr: "dix", alt: ["10"] }
        ]
      },
      {
        id: "u4l2", title: "De 11 à 1000",
        items: [
          { id: "n11", hy: "տասնմէկ",    ph: "dasnëmèg",   fr: "onze", alt: ["11"] },
          { id: "n12", hy: "տասներկու",  ph: "dasnergou",  fr: "douze", alt: ["12"] },
          { id: "n20", hy: "քսան",       ph: "k'san",      fr: "vingt", alt: ["20"] },
          { id: "n30", hy: "երեսուն",    ph: "yeresoun",   fr: "trente", alt: ["30"] },
          { id: "n40", hy: "քառասուն",   ph: "k'arasoun",  fr: "quarante", alt: ["40"] },
          { id: "n50", hy: "յիսուն",     ph: "hisoun",     fr: "cinquante", alt: ["50"] },
          { id: "n60", hy: "վաթսուն",    ph: "vat'soun",   fr: "soixante", alt: ["60"] },
          { id: "n100", hy: "հարիւր",    ph: "harioor",    fr: "cent", alt: ["100"] },
          { id: "n1000", hy: "հազար",    ph: "hazar",      fr: "mille", alt: ["1000"] }
        ]
      },
      {
        id: "u4l3", title: "Compter pour de vrai",
        items: [
          { id: "kani-had", hy: "Քանի՞ հատ",  ph: "k'ani had",  fr: "Combien ?", alt: ["combien de"] },
          { id: "yergou-sourtch", hy: "Երկու սուրճ, հաճիս", ph: "yergou sourtch, hadjis", fr: "Deux cafés, s'il vous plaît" },
          { id: "mèg-hats", hy: "Մէկ հաց, հաճիս", ph: "mèg hats, hadjis", fr: "Un pain, s'il vous plaît" },
          { id: "arachin", hy: "առաջին",     ph: "aratchin",   fr: "premier" },
          { id: "yergrort", hy: "երկրորդ",   ph: "yergrort",   fr: "deuxième" }
        ]
      }
    ]
  },

  // ===========================================================================
  {
    id: "u5", num: 5, title: "La famille", hy: "Ընտանիք", emoji: "👨‍👩‍👧",
    intro: "Le cœur de toute conversation arménienne : parler des siens.",
    lessons: [
      {
        id: "u5l1", title: "Papa, maman",
        items: [
          { id: "ëndanik", hy: "ընտանիք", ph: "ëndanik'",  fr: "la famille", alt: ["famille"] },
          { id: "mayr",    hy: "մայր",     ph: "mayr",      fr: "la mère", alt: ["mere", "maman"] },
          { id: "mama",    hy: "մամա",     ph: "mama",      fr: "maman" },
          { id: "hayr",    hy: "հայր",     ph: "hayr",      fr: "le père", alt: ["pere", "papa"] },
          { id: "baba",    hy: "պապա",     ph: "baba",      fr: "papa" },
          { id: "medz-mayr", hy: "մեծ մայր", ph: "medz mayr", fr: "la grand-mère", alt: ["grand mere", "mamie"] },
          { id: "medz-hayr", hy: "մեծ հայր", ph: "medz hayr", fr: "le grand-père", alt: ["grand pere", "papi"] }
        ]
      },
      {
        id: "u5l2", title: "Frères et sœurs",
        items: [
          { id: "yeghpayr", hy: "եղբայր",   ph: "yeghpayr",  fr: "le frère", alt: ["frere"] },
          { id: "koyr",     hy: "քոյր",     ph: "k'oyr",     fr: "la sœur", alt: ["soeur"] },
          { id: "dgha",     hy: "տղայ",     ph: "dëgha",     fr: "le garçon", alt: ["garcon", "le fils", "fils"] },
          { id: "aghtchig", hy: "աղջիկ",    ph: "aghtchig",  fr: "la fille", alt: ["fille"] },
          { id: "zavag",    hy: "զաւակ",    ph: "zavag",     fr: "l'enfant", alt: ["enfant"] },
          { id: "amousin",  hy: "ամուսին",  ph: "amousin",   fr: "le mari", alt: ["mari", "epoux", "le conjoint"] },
          { id: "guin",     hy: "կին",      ph: "guin",      fr: "la femme", alt: ["femme", "epouse"] },
          { id: "ënguer",   hy: "ընկեր",    ph: "ënguer",    fr: "l'ami", alt: ["ami", "copain"] },
          { id: "ënguerouhi", hy: "ընկերուհի", ph: "ënguerouhi", fr: "l'amie", alt: ["amie", "copine"] }
        ]
      },
      {
        id: "u5l3", title: "Parler de sa famille",
        items: [
          { id: "ëndanik-medz", hy: "Ընտանիքս մեծ է", ph: "ëndanik's medz è", fr: "Ma famille est grande" },
          { id: "yergou-zavag", hy: "Երկու զաւակ ունիմ", ph: "yergou zavag ounim", fr: "J'ai deux enfants" },
          { id: "koyr-ounis", hy: "Քոյր ունի՞ս",  ph: "k'oyr ounis",  fr: "As-tu une sœur ?" },
          { id: "mayrs-hay", hy: "Մայրս հայ է",   ph: "mayrs hay è",  fr: "Ma mère est arménienne" },
          { id: "ënguers-e", hy: "Ասիկա ընկերս է", ph: "asiga ënguers è", fr: "C'est mon ami" }
        ]
      }
    ]
  },

  // ===========================================================================
  {
    id: "u6", num: 6, title: "À table", hy: "Սեղանին", emoji: "🍽️",
    intro: "Manger, boire, et porter un toast comme il faut.",
    lessons: [
      {
        id: "u6l1", title: "Boire et manger",
        items: [
          { id: "hats",   hy: "հաց",    ph: "hats",    fr: "le pain", alt: ["pain"] },
          { id: "tchour", hy: "ջուր",   ph: "tchour",  fr: "l'eau", alt: ["eau"] },
          { id: "kini",   hy: "գինի",   ph: "kini",    fr: "le vin", alt: ["vin"] },
          { id: "sourtch", hy: "սուրճ", ph: "sourtch", fr: "le café", alt: ["cafe"] },
          { id: "tey",    hy: "թէյ",    ph: "t'èy",    fr: "le thé", alt: ["the"] },
          { id: "gat",    hy: "կաթ",    ph: "gat'",    fr: "le lait", alt: ["lait"] },
          { id: "banir",  hy: "պանիր",  ph: "banir",   fr: "le fromage", alt: ["fromage"] },
          { id: "mis",    hy: "միս",    ph: "mis",     fr: "la viande", alt: ["viande"] },
          { id: "tsoug",  hy: "ձուկ",   ph: "tsoug",   fr: "le poisson", alt: ["poisson"] },
          { id: "mirk",   hy: "միրգ",   ph: "mirk",    fr: "le fruit", alt: ["fruit", "fruits"] }
        ]
      },
      {
        id: "u6l2", title: "C'est bon !",
        items: [
          { id: "hamov",  hy: "համով",   ph: "hamov",    fr: "délicieux", alt: ["bon", "savoureux"] },
          { id: "kaghtsër", hy: "քաղցր", ph: "k'aghtsër", fr: "sucré" },
          { id: "agh",    hy: "աղ",      ph: "agh",      fr: "le sel", alt: ["sel"] },
          { id: "anouch-ëlla", hy: "Անուշ ըլլայ", ph: "anouch ëlla", fr: "Bon appétit", lit: "que ce soit doux" },
          { id: "guenatset", hy: "Կենա՜ցդ", ph: "guenats'ët", fr: "À ta santé !", alt: ["sante", "tchin tchin"], tip: "Le toast qu'on entend à toutes les tables arméniennes." },
          { id: "chad-hamov-er", hy: "Շատ համով էր", ph: "chad hamov èr", fr: "C'était très bon" }
        ]
      },
      {
        id: "u6l3", title: "Commander",
        items: [
          { id: "oudel", hy: "ուտել",  ph: "oudel",  fr: "manger" },
          { id: "khëmel", hy: "խմել",  ph: "khëmel", fr: "boire" },
          { id: "gouzem", hy: "Կ'ուզեմ", ph: "g'ouzem", fr: "Je voudrais", alt: ["je veux"] },
          { id: "tchour-gouzem", hy: "Ջուր կ'ուզեմ", ph: "tchour g'ouzem", fr: "Je voudrais de l'eau" },
          { id: "anoti-em", hy: "Անօթի եմ", ph: "anot'i em", fr: "J'ai faim" },
          { id: "dzarav-em", hy: "Ծարաւ եմ", ph: "dzarav em", fr: "J'ai soif" }
        ]
      }
    ]
  }
,
  // ===========================================================================
  {
    id: "u7", num: 7, title: "Poser des questions", hy: "Հարցումներ", emoji: "❓",
    intro: "Les sept mots qui permettent de relancer n'importe quelle conversation.",
    lessons: [
      {
        id: "u7l1", title: "Les mots interrogatifs",
        items: [
          { id: "intch",    hy: "Ի՞նչ",     ph: "intch",    fr: "Quoi", alt: ["que", "qu est ce que"] },
          { id: "ov",       hy: "Ո՞վ",      ph: "ov",       fr: "Qui" },
          { id: "our",      hy: "Ո՞ւր",     ph: "our",      fr: "Où" },
          { id: "yerp",     hy: "Ե՞րբ",     ph: "yerp",     fr: "Quand" },
          { id: "intchou",  hy: "Ինչո՞ւ",   ph: "intchou",  fr: "Pourquoi" },
          { id: "intchbes", hy: "Ինչպէ՞ս",  ph: "intchbès", fr: "Comment" },
          { id: "kani",     hy: "Քանի՞",    ph: "k'ani",    fr: "Combien" },
          { id: "vor",      hy: "Ո՞ր",      ph: "vor",      fr: "Lequel", alt: ["quel"] }
        ]
      },
      {
        id: "u7l2", title: "Vraies questions",
        items: [
          { id: "intch-e-asiga", hy: "Ի՞նչ է ասիկա", ph: "intch è asiga", fr: "Qu'est-ce que c'est ?", alt: ["c est quoi ca", "qu est ce que c est"] },
          { id: "our-es",   hy: "Ո՞ւր ես",      ph: "our es",      fr: "Où es-tu ?" },
          { id: "ov-e-an",  hy: "Ո՞վ է ան",     ph: "ov è an",     fr: "Qui est-ce ?", alt: ["qui est il", "qui est elle"] },
          { id: "yerp-gou-kas", hy: "Ե՞րբ կու գաս", ph: "yerp gou kas", fr: "Quand viens-tu ?" },
          { id: "intchou-ayt", hy: "Ինչո՞ւ ոչ",  ph: "intchou votch", fr: "Pourquoi pas ?" },
          { id: "gërnas-okhnel", hy: "Կրնա՞ս օգնել ինծի", ph: "gërnas okhnel indzi", fr: "Peux-tu m'aider ?" }
        ]
      }
    ]
  },

  // ===========================================================================
  {
    id: "u8", num: 8, title: "Jours et heures", hy: "Օրերը", emoji: "📅",
    intro: "Les jours de la semaine, et les mots du temps qui passe.",
    lessons: [
      {
        id: "u8l1", title: "Les sept jours",
        items: [
          { id: "d1", hy: "Երկուշաբթի",  ph: "yergouchapt'i",  fr: "lundi" },
          { id: "d2", hy: "Երեքշաբթի",   ph: "yerek'chapt'i",  fr: "mardi" },
          { id: "d3", hy: "Չորեքշաբթի",  ph: "tchorek'chapt'i", fr: "mercredi" },
          { id: "d4", hy: "Հինգշաբթի",   ph: "hinkchapt'i",    fr: "jeudi" },
          { id: "d5", hy: "Ուրբաթ",      ph: "ourpat'",        fr: "vendredi" },
          { id: "d6", hy: "Շաբաթ",       ph: "chapat'",        fr: "samedi" },
          { id: "d7", hy: "Կիրակի",      ph: "guiraki",        fr: "dimanche" }
        ]
      },
      {
        id: "u8l2", title: "Hier, aujourd'hui, demain",
        items: [
          { id: "aysor",  hy: "այսօր",   ph: "aysor",   fr: "aujourd'hui" },
          { id: "vaghë",  hy: "վաղը",    ph: "vaghë",   fr: "demain" },
          { id: "yerek",  hy: "երէկ",    ph: "yerèg",   fr: "hier" },
          { id: "hima",   hy: "հիմա",    ph: "hima",    fr: "maintenant" },
          { id: "michd",  hy: "միշտ",    ph: "michd",   fr: "toujours" },
          { id: "yerpek", hy: "երբեք",   ph: "yerpek'", fr: "jamais" },
          { id: "aravod", hy: "առաւօտ",  ph: "aravod",  fr: "le matin", alt: ["matin"] },
          { id: "guesor", hy: "կէսօր",   ph: "guèsor",  fr: "midi" },
          { id: "irigoun", hy: "իրիկուն", ph: "irigoun", fr: "le soir", alt: ["soir"] },
          { id: "kicher", hy: "գիշեր",   ph: "kicher",  fr: "la nuit", alt: ["nuit"] }
        ]
      },
      {
        id: "u8l3", title: "Quelle heure ?",
        items: [
          { id: "jamë-kanisn", hy: "Ժամը քանի՞սն է", ph: "jamë k'anisn è", fr: "Quelle heure est-il ?" },
          { id: "aysor-ourpat", hy: "Այսօր Ուրբաթ է", ph: "aysor Ourpat' è", fr: "Aujourd'hui c'est vendredi" },
          { id: "vaghë-gou-kam", hy: "Վաղը կու գամ", ph: "vaghë gou kam", fr: "Je viens demain" },
          { id: "chapat", hy: "շաբաթ", ph: "chapat'", fr: "la semaine", alt: ["semaine"], tip: "Même mot que « samedi » : le contexte fait la différence." },
          { id: "amis", hy: "ամիս", ph: "amis", fr: "le mois", alt: ["mois"] },
          { id: "dari", hy: "տարի", ph: "dari", fr: "l'année", alt: ["annee", "an"] }
        ]
      }
    ]
  },

  // ===========================================================================
  {
    id: "u9", num: 9, title: "En ville", hy: "Քաղաքին մէջ", emoji: "🏙️",
    intro: "Se repérer, demander son chemin, acheter quelque chose.",
    lessons: [
      {
        id: "u9l1", title: "Les lieux",
        items: [
          { id: "kaghak",  hy: "քաղաք",      ph: "k'aghak'",     fr: "la ville", alt: ["ville"] },
          { id: "doun",    hy: "տուն",        ph: "doun",         fr: "la maison", alt: ["maison"] },
          { id: "poghots", hy: "փողոց",      ph: "p'oghots'",    fr: "la rue", alt: ["rue"] },
          { id: "khanout", hy: "խանութ",     ph: "khanout'",     fr: "le magasin", alt: ["magasin", "boutique"] },
          { id: "chouga",  hy: "շուկայ",     ph: "chouga",       fr: "le marché", alt: ["marche"] },
          { id: "tbrots",  hy: "դպրոց",      ph: "tëbrots'",     fr: "l'école", alt: ["ecole"] },
          { id: "yegeghetsi", hy: "եկեղեցի", ph: "yeguéghetsi",  fr: "l'église", alt: ["eglise"] },
          { id: "hivantanots", hy: "հիւանդանոց", ph: "hivantanots'", fr: "l'hôpital", alt: ["hopital"] },
          { id: "gayaran", hy: "կայարան",    ph: "gayaran",      fr: "la gare", alt: ["gare"] },
          { id: "otagayan", hy: "օդակայան",  ph: "otagayan",     fr: "l'aéroport", alt: ["aeroport"] }
        ]
      },
      {
        id: "u9l2", title: "Demander son chemin",
        items: [
          { id: "our-e-gayaran", hy: "Ո՞ւր է կայարանը", ph: "our è gayaranë", fr: "Où est la gare ?" },
          { id: "tsakh",  hy: "ձախ",    ph: "tsakh",   fr: "gauche", alt: ["a gauche"] },
          { id: "atch",   hy: "աջ",     ph: "atch",    fr: "droite", alt: ["a droite"] },
          { id: "oughigh", hy: "ուղիղ", ph: "oughigh", fr: "tout droit" },
          { id: "mod",    hy: "մօտ",    ph: "mod",     fr: "près", alt: ["pres", "proche"] },
          { id: "herou",  hy: "հեռու",  ph: "hérou",   fr: "loin" },
          { id: "hos",    hy: "հոս",    ph: "hos",     fr: "ici" },
          { id: "hon",    hy: "հոն",    ph: "hon",     fr: "là-bas", alt: ["la bas", "la", "la-bas"] }
        ]
      },
      {
        id: "u9l3", title: "Acheter",
        items: [
          { id: "vorkan-e", hy: "Ո՞րքան է",  ph: "vork'an è",  fr: "Combien ça coûte ?", alt: ["c est combien", "combien ca coute"] },
          { id: "chad-sough", hy: "Շատ սուղ է", ph: "chad sough è", fr: "C'est très cher" },
          { id: "ajan",   hy: "աժան",      ph: "ajan",       fr: "pas cher", alt: ["bon marche"] },
          { id: "gouzem-asiga", hy: "Ասիկա կ'ուզեմ", ph: "asiga g'ouzem", fr: "Je voudrais celui-ci", alt: ["je veux ca", "je voudrais ca"] },
          { id: "tram",   hy: "դրամ",      ph: "tëram",      fr: "l'argent", alt: ["argent"] }
        ]
      }
    ]
  },

  // ===========================================================================
  {
    id: "u10", num: 10, title: "Dire ce qu'on ressent", hy: "Զգացումներ", emoji: "💛",
    intro: "Les adjectifs du quotidien, et les mots du cœur.",
    lessons: [
      {
        id: "u10l1", title: "Bon, mauvais, grand, petit",
        items: [
          { id: "lav",      hy: "լաւ",      ph: "lav",       fr: "bon", alt: ["bien"] },
          { id: "kech",     hy: "գէշ",      ph: "kèch",      fr: "mauvais" },
          { id: "medz",     hy: "մեծ",      ph: "medz",      fr: "grand" },
          { id: "bzdig",    hy: "պզտիկ",    ph: "bëzdig",    fr: "petit" },
          { id: "keghetsig", hy: "գեղեցիկ", ph: "keghetsig", fr: "beau", alt: ["belle", "joli"] },
          { id: "nor",      hy: "նոր",      ph: "nor",       fr: "nouveau", alt: ["neuf"] },
          { id: "hin",      hy: "հին",      ph: "hin",       fr: "vieux", alt: ["ancien"] },
          { id: "dak",      hy: "տաք",      ph: "dak'",      fr: "chaud" },
          { id: "pagh",     hy: "պաղ",      ph: "bagh",      fr: "froid" },
          { id: "chad",     hy: "շատ",      ph: "chad",      fr: "très", alt: ["beaucoup"] }
        ]
      },
      {
        id: "u10l2", title: "Comment je me sens",
        items: [
          { id: "ourakh",   hy: "ուրախ",    ph: "ourakh",    fr: "joyeux", alt: ["content", "heureux"] },
          { id: "dëkhour",  hy: "տխուր",    ph: "dëkhour",   fr: "triste" },
          { id: "hoknadz",  hy: "յոգնած",   ph: "hoknadz",   fr: "fatigué" },
          { id: "hivant",   hy: "հիւանդ",   ph: "hivant",    fr: "malade" },
          { id: "chad-ourakh-em", hy: "Շատ ուրախ եմ", ph: "chad ourakh em", fr: "Je suis très heureux" },
          { id: "hoknadz-em", hy: "Յոգնած եմ", ph: "hoknadz em", fr: "Je suis fatigué" },
          { id: "lav-chem", hy: "Լաւ չեմ",  ph: "lav tchem", fr: "Je ne vais pas bien" }
        ]
      },
      {
        id: "u10l3", title: "Les mots du cœur",
        items: [
          { id: "gë-sirem", hy: "Կը սիրեմ", ph: "gë sirem",  fr: "J'aime" },
          { id: "sirem-kez", hy: "Կը սիրեմ քեզ", ph: "gë sirem k'ez", fr: "Je t'aime" },
          { id: "chad-sirem-kez", hy: "Շատ կը սիրեմ քեզ", ph: "chad gë sirem k'ez", fr: "Je t'aime beaucoup" },
          { id: "sird",     hy: "սիրտ",     ph: "sird",      fr: "le cœur", alt: ["coeur"] },
          { id: "hogi",     hy: "հոգի",     ph: "hoki",      fr: "l'âme", alt: ["ame"] },
          { id: "dzënount-pari", hy: "Տարեդարձդ շնորհաւոր", ph: "daredartsët chnorhavor", fr: "Joyeux anniversaire" }
        ]
      }
    ]
  },

  // ===========================================================================
  {
    id: "u11", num: 11, title: "Les verbes utiles", hy: "Բայեր", emoji: "🏃",
    intro: "Dix verbes, et déjà on peut dire presque tout.",
    lessons: [
      {
        id: "u11l1", title: "L'infinitif",
        items: [
          { id: "ëllal",  hy: "ըլլալ",   ph: "ëllal",   fr: "être" },
          { id: "ounenal", hy: "ունենալ", ph: "ounenal", fr: "avoir" },
          { id: "yertal", hy: "երթալ",   ph: "yert'al", fr: "aller", alt: ["partir"] },
          { id: "kal",    hy: "գալ",     ph: "kal",     fr: "venir" },
          { id: "desnel", hy: "տեսնել",  ph: "desnel",  fr: "voir" },
          { id: "ësel",   hy: "ըսել",    ph: "ësel",    fr: "dire" },
          { id: "khosil", hy: "խօսիլ",   ph: "khosil",  fr: "parler" },
          { id: "kidnal", hy: "գիտնալ",  ph: "kidnal",  fr: "savoir" },
          { id: "ouzel",  hy: "ուզել",   ph: "ouzel",   fr: "vouloir" },
          { id: "gërnal", hy: "կրնալ",   ph: "gërnal",  fr: "pouvoir" }
        ]
      },
      {
        id: "u11l2", title: "Je, tu, il",
        items: [
          { id: "kidem",    hy: "Գիտեմ",       ph: "kidem",     fr: "Je sais" },
          { id: "tchem-kider", hy: "Չեմ գիտեր", ph: "tchem kider", fr: "Je ne sais pas" },
          { id: "gertam",   hy: "Կ'երթամ",     ph: "g'ert'am",  fr: "J'y vais", alt: ["je vais", "je pars"] },
          { id: "gou-kam",  hy: "Կու գամ",     ph: "gou kam",   fr: "Je viens" },
          { id: "gouzem-yertal", hy: "Կ'ուզեմ երթալ", ph: "g'ouzem yert'al", fr: "Je veux partir" },
          { id: "gërnam",   hy: "Կրնամ",       ph: "gërnam",    fr: "Je peux" },
          { id: "tchëm-gërnar", hy: "Չեմ կրնար", ph: "tchem gërnar", fr: "Je ne peux pas" },
          { id: "ounim",    hy: "Ունիմ",       ph: "ounim",     fr: "J'ai" },
          { id: "tchounim",  hy: "Չունիմ",      ph: "tchounim",  fr: "Je n'ai pas" }
        ]
      }
    ]
  },

  // ===========================================================================
  {
    id: "u12", num: 12, title: "Tenir une conversation", hy: "Խօսակցութիւն", emoji: "💬",
    intro: "On assemble tout : quatre dialogues complets, à toi de répondre.",
    dialogues: true,
    lessons: [
      { id: "u12l1", title: "La rencontre",  dialogue: "d1" },
      { id: "u12l2", title: "Au café",       dialogue: "d2" },
      { id: "u12l3", title: "Chez la famille", dialogue: "d3" },
      { id: "u12l4", title: "Dans la rue",   dialogue: "d4" }
    ]
  }
];

// =============================================================================
// Dialogues : A = l'autre personne, B = toi. Chaque réplique de B est à choisir.
// =============================================================================
export const DIALOGUES = {
  d1: {
    title: "La rencontre", emoji: "🤝",
    lines: [
      { who: "A", hy: "Բարեւ, ինչպէ՞ս ես", ph: "parev, intchbès es", fr: "Bonjour, comment vas-tu ?" },
      { who: "B", hy: "Լաւ եմ, շնորհակալ եմ", ph: "lav em, chnorhagal em", fr: "Je vais bien, merci",
        wrong: [
          { hy: "Ցտեսութիւն", ph: "tsëdesoutioun", fr: "Au revoir" },
          { hy: "Անօթի եմ", ph: "anot'i em", fr: "J'ai faim" }
        ] },
      { who: "A", hy: "Անունդ ի՞նչ է", ph: "anount intch è", fr: "Comment t'appelles-tu ?" },
      { who: "B", hy: "Անունս {NOM} է", ph: "anouns {NOM} è", fr: "Je m'appelle {NOM}",
        wrong: [
          { hy: "Քսան տարեկան եմ", ph: "k'san daregan em", fr: "J'ai vingt ans" },
          { hy: "Ո՞ւր ես", ph: "our es", fr: "Où es-tu ?" }
        ] },
      { who: "A", hy: "Ուրկէ՞ ես", ph: "ourguè es", fr: "D'où viens-tu ?" },
      { who: "B", hy: "Ֆրանսայէն եմ, Փարիզէն", ph: "fransayèn em, p'arizèn", fr: "Je viens de France, de Paris",
        wrong: [
          { hy: "Շնորհակալ եմ", ph: "chnorhagal em", fr: "Merci" },
          { hy: "Հինգ", ph: "hink", fr: "Cinq" }
        ] },
      { who: "A", hy: "Ուրախ եմ ծանօթանալու", ph: "ourakh em dzanotanalou", fr: "Enchanté !" },
      { who: "B", hy: "Ես ալ, շատ ուրախ եմ", ph: "yes al, chad ourakh em", fr: "Moi aussi, très heureux",
        wrong: [
          { hy: "Չեմ գիտեր", ph: "tchem kider", fr: "Je ne sais pas" },
          { hy: "Բարի գիշեր", ph: "pari kicher", fr: "Bonne nuit" }
        ] }
    ]
  },
  d2: {
    title: "Au café", emoji: "☕",
    lines: [
      { who: "A", hy: "Բարեւ ձեզ, ի՞նչ կ'ուզէք", ph: "parev tsez, intch g'ouzèk'", fr: "Bonjour, que désirez-vous ?" },
      { who: "B", hy: "Երկու սուրճ, հաճիս", ph: "yergou sourtch, hadjis", fr: "Deux cafés, s'il vous plaît",
        wrong: [
          { hy: "Ո՞վ է ան", ph: "ov è an", fr: "Qui est-ce ?" },
          { hy: "Յոգնած եմ", ph: "hoknadz em", fr: "Je suis fatigué" }
        ] },
      { who: "A", hy: "Հաց կ'ուզէ՞ք", ph: "hats g'ouzèk'", fr: "Voulez-vous du pain ?" },
      { who: "B", hy: "Այո, հաճիս", ph: "ayo, hadjis", fr: "Oui, s'il vous plaît",
        wrong: [
          { hy: "Ո՞ւր է կայարանը", ph: "our è gayaranë", fr: "Où est la gare ?" },
          { hy: "Տասը", ph: "dasë", fr: "Dix" }
        ] },
      { who: "A", hy: "Հրամմէ՛ց։ Անուշ ըլլայ", ph: "hëramets. anouch ëlla", fr: "Voilà. Bon appétit !" },
      { who: "B", hy: "Շատ շնորհակալ եմ", ph: "chad chnorhagal em", fr: "Merci beaucoup",
        wrong: [
          { hy: "Չեմ հասկնար", ph: "tchem hasgënar", fr: "Je ne comprends pas" },
          { hy: "Գէշ է", ph: "kèch è", fr: "C'est mauvais" }
        ] },
      { who: "A", hy: "Ո՞րքան համով էր", ph: "vork'an hamov èr", fr: "C'était bon ?" },
      { who: "B", hy: "Շատ համով էր, շնորհակալ եմ", ph: "chad hamov èr, chnorhagal em", fr: "C'était très bon, merci",
        wrong: [
          { hy: "Ծարաւ եմ", ph: "dzarav em", fr: "J'ai soif" },
          { hy: "Ո՞րքան է", ph: "vork'an è", fr: "Combien ça coûte ?" }
        ] }
    ]
  },
  d3: {
    title: "Chez la famille", emoji: "🏡",
    lines: [
      { who: "A", hy: "Բարի լոյս։ Ինչպէ՞ս ես այսօր", ph: "pari louys. intchbès es aysor", fr: "Bonjour. Comment vas-tu aujourd'hui ?" },
      { who: "B", hy: "Շատ լաւ եմ, շնորհակալ եմ", ph: "chad lav em, chnorhagal em", fr: "Je vais très bien, merci",
        wrong: [
          { hy: "Հինգշաբթի", ph: "hinkchapt'i", fr: "Jeudi" },
          { hy: "Հոն է", ph: "hon è", fr: "C'est là-bas" }
        ] },
      { who: "A", hy: "Ընտանիքդ ինչպէ՞ս է", ph: "ëndanik't intchbès è", fr: "Comment va ta famille ?" },
      { who: "B", hy: "Լաւ են։ Երկու զաւակ ունիմ", ph: "lav en. yergou zavag ounim", fr: "Ils vont bien. J'ai deux enfants",
        wrong: [
          { hy: "Ջուր կ'ուզեմ", ph: "tchour g'ouzem", fr: "Je voudrais de l'eau" },
          { hy: "Շատ սուղ է", ph: "chad sough è", fr: "C'est très cher" }
        ] },
      { who: "A", hy: "Մայրդ հո՞ս է", ph: "mayrët hos è", fr: "Ta mère est ici ?" },
      { who: "B", hy: "Ոչ, տուն է", ph: "votch, doun è", fr: "Non, elle est à la maison",
        wrong: [
          { hy: "Այո, շնորհակալ եմ", ph: "ayo, chnorhagal em", fr: "Oui, merci" },
          { hy: "Կենա՜ցդ", ph: "guenats'ët", fr: "À ta santé !" }
        ] },
      { who: "A", hy: "Վաղը կու գա՞ս", ph: "vaghë gou kas", fr: "Tu viens demain ?" },
      { who: "B", hy: "Այո, վաղը կու գամ", ph: "ayo, vaghë gou kam", fr: "Oui, je viens demain",
        wrong: [
          { hy: "Ո՞ւր ես", ph: "our es", fr: "Où es-tu ?" },
          { hy: "Չեմ կրնար խօսիլ", ph: "tchem gërnar khosil", fr: "Je ne peux pas parler" }
        ] }
    ]
  },
  d4: {
    title: "Dans la rue", emoji: "🧭",
    lines: [
      { who: "A", hy: "Ներէ՛, կրնա՞ս օգնել ինծի", ph: "néré, gërnas okhnel indzi", fr: "Pardon, peux-tu m'aider ?" },
      { who: "B", hy: "Այո, հաճոյքով", ph: "ayo, hadjouyk'ov", fr: "Oui, avec plaisir",
        wrong: [
          { hy: "Ոչ, տխուր եմ", ph: "votch, dëkhour em", fr: "Non, je suis triste" },
          { hy: "Երեք հաց", ph: "yerek' hats", fr: "Trois pains" }
        ] },
      { who: "A", hy: "Ո՞ւր է կայարանը", ph: "our è gayaranë", fr: "Où est la gare ?" },
      { who: "B", hy: "Ուղիղ, յետոյ աջ", ph: "oughigh, hedo atch", fr: "Tout droit, puis à droite",
        wrong: [
          { hy: "Շատ համով էր", ph: "chad hamov èr", fr: "C'était très bon" },
          { hy: "Անունս Վազգէն է", ph: "anouns Vazguèn è", fr: "Je m'appelle Vazken" }
        ] },
      { who: "A", hy: "Հեռո՞ւ է", ph: "hérou è", fr: "C'est loin ?" },
      { who: "B", hy: "Ոչ, շատ մօտ է", ph: "votch, chad mod è", fr: "Non, c'est tout près",
        wrong: [
          { hy: "Այո, քսան տարեկան եմ", ph: "ayo, k'san daregan em", fr: "Oui, j'ai vingt ans" },
          { hy: "Կիրակի", ph: "guiraki", fr: "Dimanche" }
        ] },
      { who: "A", hy: "Շնորհակալ եմ, ցտեսութիւն", ph: "chnorhagal em, tsëdesoutioun", fr: "Merci, au revoir" },
      { who: "B", hy: "Ցտեսութիւն, բարի օր", ph: "tsëdesoutioun, pari or", fr: "Au revoir, bonne journée",
        wrong: [
          { hy: "Բարի գիշեր", ph: "pari kicher", fr: "Bonne nuit" },
          { hy: "Չեմ գիտեր", ph: "tchem kider", fr: "Je ne sais pas" }
        ] }
    ]
  }
};

// --- Index à plat : id -> item, et liste de tous les items -------------------
export const ALL_ITEMS = [];
export const ITEM_BY_ID = Object.create(null);
export const LESSONS = [];

for (const unit of UNITS) {
  for (const lesson of unit.lessons) {
    const meta = { ...lesson, unitId: unit.id, unitNum: unit.num, unitTitle: unit.title, emoji: unit.emoji };
    if (lesson.range) {
      meta.kind = "alphabet";
      meta.letters = ALPHABET.slice(lesson.range[0], lesson.range[1]);
      meta.items = meta.letters.map((l, i) => ({
        id: "L" + (lesson.range[0] + i), hy: l.hy, ph: l.ph, fr: l.fr, name: l.name, letter: true
      }));
    } else if (lesson.dialogue) {
      meta.kind = "dialogue";
      meta.items = [];
    } else {
      meta.kind = "vocab";
    }
    for (const it of meta.items) {
      it.lessonId = lesson.id;
      it.unitId = unit.id;
      ALL_ITEMS.push(it);
      ITEM_BY_ID[it.id] = it;
    }
    LESSONS.push(meta);
  }
}

export const TOTAL_ITEMS = ALL_ITEMS.length;
