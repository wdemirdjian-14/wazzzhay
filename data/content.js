// =============================================================================
// Wazzzhay — contenu pédagogique : arménien ORIENTAL, celui d'Arménie (Erevan)
// Orthographe réformée (celle utilisée en Arménie), phonétique pour un lecteur
// francophone.
//
// Conventions de la phonétique :
//   e   = é/è français, toujours prononcé (jamais muet)     ou = « ou » de loup
//   ë   = « e » très court, comme le e de « petit » (ը)
//   k' t' p' ts' = consonnes aspirées : un souffle d'air suit (ք թ փ ց)
//   k t p ts     = les mêmes, sans souffle                   (կ տ պ ծ)
//   b d g dz dj  = consonnes sonores                          (բ դ գ ձ ջ)
//   tch = « tch » de tchèque (ճ et չ)   ch = « ch » de chat (շ)   j = jour (ժ)
//   kh  = « j » espagnol / ch allemand (խ)   gh = r grasseyé du fond de la gorge (ղ)
//   r (ռ) = r bien roulé                     y = « y » de yaourt (յ)
//
// Chaque item : id unique · hy (écriture) · ph (phonétique) · fr (français)
//               alt (autres réponses acceptées) · lit (traduction littérale) · tip (astuce)
// Les « id » ne changent jamais : la progression et les enregistrements audio
// du Studio y sont rattachés. Un natif peut corriger CE SEUL fichier.
// =============================================================================

export const ALPHABET = [
  { hy: "Ա ա", name: "ayb",    ph: "a",      fr: "a — comme dans « papa »" },
  { hy: "Բ բ", name: "ben",    ph: "b",      fr: "b — comme « bateau »" },
  { hy: "Գ գ", name: "gim",    ph: "g",      fr: "g dur — comme « gare »" },
  { hy: "Դ դ", name: "da",     ph: "d",      fr: "d — comme « dame »" },
  { hy: "Ե ե", name: "yetch",  ph: "e / ye", fr: "é — « yé » en début de mot" },
  { hy: "Զ զ", name: "za",     ph: "z",      fr: "z — comme « zéro »" },
  { hy: "Է է", name: "e",      ph: "e",      fr: "é — ne s'écrit qu'en début de mot" },
  { hy: "Ը ը", name: "ët",     ph: "ë",      fr: "e très court, comme « petit »" },
  { hy: "Թ թ", name: "t'o",    ph: "t'",     fr: "t aspiré — un souffle suit le t" },
  { hy: "Ժ ժ", name: "je",     ph: "j",      fr: "j — comme « jour »" },
  { hy: "Ի ի", name: "ini",    ph: "i",      fr: "i — comme « midi »" },
  { hy: "Լ լ", name: "lyoun",  ph: "l",      fr: "l — comme « lune »" },
  { hy: "Խ խ", name: "khe",    ph: "kh",     fr: "kh — le « j » espagnol de Juan" },
  { hy: "Ծ ծ", name: "tsa",    ph: "ts",     fr: "ts sec — comme « tsar »" },
  { hy: "Կ կ", name: "ken",    ph: "k",      fr: "k — comme « carte »" },
  { hy: "Հ հ", name: "ho",     ph: "h",      fr: "h soufflé — comme l'anglais « hello »" },
  { hy: "Ձ ձ", name: "dza",    ph: "dz",     fr: "dz — comme « adzuki »" },
  { hy: "Ղ ղ", name: "ghat",   ph: "gh",     fr: "r grasseyé du fond de la gorge" },
  { hy: "Ճ ճ", name: "tche",   ph: "tch",    fr: "tch sec — comme « tchèque »" },
  { hy: "Մ մ", name: "men",    ph: "m",      fr: "m — comme « maman »" },
  { hy: "Յ յ", name: "hi",     ph: "y",      fr: "y — comme « yaourt »" },
  { hy: "Ն ն", name: "nou",    ph: "n",      fr: "n — comme « nous »" },
  { hy: "Շ շ", name: "cha",    ph: "ch",     fr: "ch — comme « chat »" },
  { hy: "Ո ո", name: "vo",     ph: "o / vo", fr: "o — « vo » en début de mot" },
  { hy: "Չ չ", name: "tcha",   ph: "tch",    fr: "tch aspiré — un souffle suit" },
  { hy: "Պ պ", name: "pe",     ph: "p",      fr: "p — comme « papa »" },
  { hy: "Ջ ջ", name: "dje",    ph: "dj",     fr: "dj — comme « djinn »" },
  { hy: "Ռ ռ", name: "ra",     ph: "r",      fr: "r roulé, bien appuyé" },
  { hy: "Ս ս", name: "se",     ph: "s",      fr: "s — comme « sel »" },
  { hy: "Վ վ", name: "vev",    ph: "v",      fr: "v — comme « vie »" },
  { hy: "Տ տ", name: "tyoun",  ph: "t",      fr: "t — comme « table »" },
  { hy: "Ր ր", name: "re",     ph: "r",      fr: "r léger, à peine roulé" },
  { hy: "Ց ց", name: "ts'o",   ph: "ts'",    fr: "ts aspiré — un souffle suit" },
  { hy: "Ւ ւ", name: "hyoun",  ph: "(ou)",   fr: "ne s'écrit plus seule en Arménie : on la voit dans « ու »" },
  { hy: "Փ փ", name: "p'your", ph: "p'",     fr: "p aspiré — un souffle suit le p" },
  { hy: "Ք ք", name: "k'e",    ph: "k'",     fr: "k aspiré — un souffle suit le k" },
  { hy: "Օ օ", name: "o",      ph: "o",      fr: "o — comme « dos » (début de mot)" },
  { hy: "Ֆ ֆ", name: "fe",     ph: "f",      fr: "f — comme « fête »" },
  { hy: "ՈՒ ու", name: "ou",   ph: "ou",     fr: "ou — comme « loup » (lettre double)" },
  { hy: "և",     name: "yev",  ph: "yev",    fr: "« et » — ligature très courante" }
];

export const UNITS = [
  // ===========================================================================
  {
    id: "u1", num: 1, title: "Bonjour", hy: "Բարև", emoji: "👋",
    intro: "Les tout premiers mots : saluer, dire merci, demander comment ça va.",
    lessons: [
      {
        id: "u1l1", title: "Saluer",
        items: [
          { id: "parev",      hy: "Բարև",           ph: "barev",          fr: "Bonjour", alt: ["salut"], tip: "Le mot le plus utile de tous. En Arménie, Բ se dit « b » : « barev »." },
          { id: "parev-tsez", hy: "Բարև ձեզ",       ph: "barev dzez",     fr: "Bonjour (à vous)", alt: ["bonjour a vous", "bonjour vous"], tip: "La version polie, avec « ձեզ » = à vous." },
          { id: "pari-louys", hy: "Բարի լույս",     ph: "bari louys",     fr: "Bonjour (le matin)", alt: ["bon matin", "bonne matinee"], lit: "bonne lumière" },
          { id: "pari-irigoun", hy: "Բարի երեկո",   ph: "bari yereko",    fr: "Bonsoir", lit: "bon soir" },
          { id: "pari-kicher", hy: "Բարի գիշեր",    ph: "bari gicher",    fr: "Bonne nuit" },
          { id: "tsdesoutioun", hy: "Ցտեսություն",  ph: "ts'tesout'youn", fr: "Au revoir", alt: ["a bientot"], tip: "À l'oral on entend souvent « stesout'youn », le ց s'avale." },
          { id: "mintchev-hedo", hy: "Մինչև հետո",  ph: "mintchev heto",  fr: "À plus tard", alt: ["a plus", "a tout a l heure"] }
        ]
      },
      {
        id: "u1l2", title: "Oui, non, merci",
        items: [
          { id: "ayo",   hy: "Այո",              ph: "ayo",              fr: "Oui" },
          { id: "votch", hy: "Ոչ",               ph: "votch",            fr: "Non" },
          { id: "chnorhagal", hy: "Շնորհակալ եմ", ph: "chnorhakal em",   fr: "Merci", lit: "je suis reconnaissant", tip: "Le « merci » soigné. À l'oral, beaucoup disent simplement « mersi » — venu du français !" },
          { id: "chad-chnorhagal", hy: "Շատ շնորհակալ եմ", ph: "chat chnorhakal em", fr: "Merci beaucoup" },
          { id: "mersi", hy: "Մերսի",            ph: "mersi",            fr: "Merci (familier)" },
          { id: "hadjoykov", hy: "Հաճույքով",    ph: "hatchouyk'ov",     fr: "Avec plaisir", alt: ["je t en prie", "de rien"] },
          { id: "neré", hy: "Կներե՛ս",           ph: "kneres",           fr: "Pardon", alt: ["excuse moi", "excusez moi"], tip: "Pour vouvoyer : « Կներե՛ք » (knerek')." },
          { id: "khentrem", hy: "Խնդրեմ",        ph: "khndrem",          fr: "Je vous en prie", alt: ["de rien", "je t en prie"] },
          { id: "hadjis", hy: "Խնդրում եմ",      ph: "khndroum em",      fr: "S'il te plaît", alt: ["s il vous plait", "stp", "s il te plait"], tip: "Le même mot sert pour « je t'en prie » et « s'il te plaît »." }
        ]
      },
      {
        id: "u1l3", title: "Comment ça va ?",
        items: [
          { id: "intchbes-es", hy: "Ինչպե՞ս ես",  ph: "intchpes es",     fr: "Comment vas-tu ?", alt: ["comment ca va", "ca va"] },
          { id: "intchbes-ek", hy: "Ինչպե՞ս եք",  ph: "intchpes ek'",    fr: "Comment allez-vous ?" },
          { id: "lav-em",      hy: "Լավ եմ",      ph: "lav em",          fr: "Je vais bien", alt: ["ca va bien", "je suis bien"] },
          { id: "chad-lav-em", hy: "Շատ լավ եմ",  ph: "chat lav em",     fr: "Je vais très bien" },
          { id: "toun-intchbes", hy: "Դու ինչպե՞ս ես", ph: "dou intchpes es", fr: "Et toi, comment vas-tu ?" },
          { id: "vonts-es", hy: "Ո՞նց ես",       ph: "vonts es",         fr: "Ça va ? (très familier)", alt: ["ca va", "comment ca va"], tip: "C'est LA formule qu'on entend dans la rue à Erevan." }
        ]
      }
    ]
  },

  // ===========================================================================
  {
    id: "u2", num: 2, title: "Se présenter", hy: "Ծանոթանանք", emoji: "🤝",
    intro: "Dire son nom, d'où on vient, et avouer qu'on débute en arménien.",
    lessons: [
      {
        id: "u2l1", title: "Mon nom",
        items: [
          { id: "anouns-e", hy: "Անունս … է",      ph: "anouns … e",     fr: "Je m'appelle …", lit: "mon nom est …" },
          { id: "anount-intch", hy: "Անունդ ի՞նչ է", ph: "anound intch e", fr: "Comment t'appelles-tu ?", alt: ["quel est ton nom", "c est quoi ton nom"] },
          { id: "ourakh-dzanotanalou", hy: "Ուրախ եմ ծանոթանալու", ph: "ourakh em tsanot'analou", fr: "Enchanté", alt: ["ravi de te connaitre", "enchantee"] },
          { id: "yes",    hy: "Ես",     ph: "yes",    fr: "Je, moi" },
          { id: "toun",   hy: "Դու",    ph: "dou",    fr: "Tu, toi" },
          { id: "an",     hy: "Նա",     ph: "na",     fr: "Il, elle" },
          { id: "menk",   hy: "Մենք",   ph: "menk'",  fr: "Nous" },
          { id: "touk",   hy: "Դուք",   ph: "douk'",  fr: "Vous" },
          { id: "anonk",  hy: "Նրանք",  ph: "nrank'", fr: "Ils, elles" }
        ]
      },
      {
        id: "u2l2", title: "D'où viens-tu ?",
        items: [
          { id: "ourgue-es", hy: "Որտեղի՞ց ես",   ph: "vorteghits es",  fr: "D'où viens-tu ?", alt: ["d ou es tu", "tu viens d ou"] },
          { id: "fransatsi-em", hy: "Ֆրանսացի եմ", ph: "fransats'i em", fr: "Je suis français", alt: ["je suis francaise"] },
          { id: "hay-em", hy: "Հայ եմ",           ph: "hay em",         fr: "Je suis arménien", alt: ["je suis armenienne"] },
          { id: "parizen-em", hy: "Փարիզից եմ",   ph: "p'arizits em",   fr: "Je viens de Paris", alt: ["je suis de paris"] },
          { id: "fransayen-em", hy: "Ֆրանսիայից եմ", ph: "fransiayits em", fr: "Je viens de France", alt: ["je suis de france"] },
          { id: "kani-daregan", hy: "Քանի՞ տարեկան ես", ph: "k'ani tarekan es", fr: "Quel âge as-tu ?" },
          { id: "yeresoun-daregan", hy: "Երեսուն տարեկան եմ", ph: "yeresoun tarekan em", fr: "J'ai trente ans" }
        ]
      },
      {
        id: "u2l3", title: "Je débute en arménien",
        items: [
          { id: "hayeren-khosis", hy: "Հայերեն խոսու՞մ ես", ph: "hayeren khosoum es", fr: "Tu parles arménien ?", tip: "En Arménie, le présent se forme avec « -ում » + եմ : խոսում եմ = je parle." },
          { id: "kitch-me", hy: "Մի քիչ",         ph: "mi kitch",        fr: "Un peu" },
          { id: "kitch-khosim", hy: "Մի քիչ հայերեն խոսում եմ", ph: "mi kitch hayeren khosoum em", fr: "Je parle un peu arménien" },
          { id: "tchem-hasgnar", hy: "Չեմ հասկանում", ph: "tchem haskanoum", fr: "Je ne comprends pas" },
          { id: "tantagh-khosé", hy: "Դանդաղ խոսի՛ր, խնդրում եմ", ph: "dandagh khosir, khndroum em", fr: "Parle lentement, s'il te plaît" },
          { id: "gergin-ese", hy: "Նորի՛ց ասա",   ph: "norits asa",      fr: "Répète", alt: ["dis le encore", "repete s il te plait"] },
          { id: "intch-gë-nchanague", hy: "Ի՞նչ է նշանակում", ph: "intch e nchanakoum", fr: "Qu'est-ce que ça veut dire ?" },
          { id: "hayeren-sorvim", hy: "Հայերեն սովորում եմ", ph: "hayeren sovoroum em", fr: "J'apprends l'arménien" }
        ]
      }
    ]
  },

  // ===========================================================================
  {
    id: "u3", num: 3, title: "L'alphabet", hy: "Այբուբեն", emoji: "🔤",
    intro: "38 lettres inventées en 405 par Mesrop Machtots, plus ու et և. On les voit par petits paquets.",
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
    id: "u4", num: 4, title: "Les chiffres", hy: "Թվերը", emoji: "🔢",
    intro: "Compter, donner son âge, commander deux cafés.",
    lessons: [
      {
        id: "u4l1", title: "De 1 à 10",
        items: [
          { id: "n1",  hy: "մեկ",    ph: "mek",     fr: "un", alt: ["1"] },
          { id: "n2",  hy: "երկու",  ph: "yerkou",  fr: "deux", alt: ["2"] },
          { id: "n3",  hy: "երեք",   ph: "yerek'",  fr: "trois", alt: ["3"] },
          { id: "n4",  hy: "չորս",   ph: "tchors",  fr: "quatre", alt: ["4"] },
          { id: "n5",  hy: "հինգ",   ph: "hing",    fr: "cinq", alt: ["5"] },
          { id: "n6",  hy: "վեց",    ph: "vets'",   fr: "six", alt: ["6"] },
          { id: "n7",  hy: "յոթ",    ph: "yot'",    fr: "sept", alt: ["7"] },
          { id: "n8",  hy: "ութ",    ph: "out'",    fr: "huit", alt: ["8"] },
          { id: "n9",  hy: "ինը",    ph: "inë",     fr: "neuf", alt: ["9"] },
          { id: "n10", hy: "տասը",   ph: "tasë",    fr: "dix", alt: ["10"] }
        ]
      },
      {
        id: "u4l2", title: "De 11 à 1000",
        items: [
          { id: "n11", hy: "տասնմեկ",    ph: "tasnmek",    fr: "onze", alt: ["11"] },
          { id: "n12", hy: "տասներկու",  ph: "tasnerkou",  fr: "douze", alt: ["12"] },
          { id: "n20", hy: "քսան",       ph: "k'san",      fr: "vingt", alt: ["20"] },
          { id: "n30", hy: "երեսուն",    ph: "yeresoun",   fr: "trente", alt: ["30"] },
          { id: "n40", hy: "քառասուն",   ph: "k'arasoun",  fr: "quarante", alt: ["40"] },
          { id: "n50", hy: "հիսուն",     ph: "hisoun",     fr: "cinquante", alt: ["50"] },
          { id: "n60", hy: "վաթսուն",    ph: "vat'soun",   fr: "soixante", alt: ["60"] },
          { id: "n100", hy: "հարյուր",   ph: "haryour",    fr: "cent", alt: ["100"] },
          { id: "n1000", hy: "հազար",    ph: "hazar",      fr: "mille", alt: ["1000"] }
        ]
      },
      {
        id: "u4l3", title: "Compter pour de vrai",
        items: [
          { id: "kani-had", hy: "Քանի՞ հատ",  ph: "k'ani hat",  fr: "Combien ?", alt: ["combien de"] },
          { id: "yergou-sourtch", hy: "Երկու սուրճ, խնդրում եմ", ph: "yerkou sourtch, khndroum em", fr: "Deux cafés, s'il vous plaît" },
          { id: "mèg-hats", hy: "Մեկ հաց, խնդրում եմ", ph: "mek hats', khndroum em", fr: "Un pain, s'il vous plaît" },
          { id: "arachin", hy: "առաջին",     ph: "aradjin",    fr: "premier" },
          { id: "yergrort", hy: "երկրորդ",   ph: "yerkrord",   fr: "deuxième" }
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
          { id: "ëndanik", hy: "ընտանիք",  ph: "ëntanik'",  fr: "la famille", alt: ["famille"] },
          { id: "mayr",    hy: "մայր",      ph: "mayr",      fr: "la mère", alt: ["mere", "maman"] },
          { id: "mama",    hy: "մամա",      ph: "mama",      fr: "maman", alt: ["mamie"], tip: "On dit aussi « մայրիկ » (mayrik), plus tendre." },
          { id: "hayr",    hy: "հայր",      ph: "hayr",      fr: "le père", alt: ["pere", "papa"] },
          { id: "baba",    hy: "պապա",      ph: "papa",      fr: "papa", tip: "On dit aussi « հայրիկ » (hayrik)." },
          { id: "medz-mayr", hy: "տատիկ",   ph: "tatik",     fr: "la grand-mère", alt: ["grand mere", "mamie"] },
          { id: "medz-hayr", hy: "պապիկ",   ph: "papik",     fr: "le grand-père", alt: ["grand pere", "papi"] }
        ]
      },
      {
        id: "u5l2", title: "Frères et sœurs",
        items: [
          { id: "yeghpayr", hy: "եղբայր",   ph: "yeghbayr",  fr: "le frère", alt: ["frere"] },
          { id: "koyr",     hy: "քույր",    ph: "k'ouyr",    fr: "la sœur", alt: ["soeur"] },
          { id: "dgha",     hy: "տղա",      ph: "tgha",      fr: "le garçon", alt: ["garcon", "le fils", "fils"] },
          { id: "aghtchig", hy: "աղջիկ",    ph: "aghdjik",   fr: "la fille", alt: ["fille"] },
          { id: "zavag",    hy: "երեխա",    ph: "yerekha",   fr: "l'enfant", alt: ["enfant"] },
          { id: "amousin",  hy: "ամուսին",  ph: "amousin",   fr: "le mari", alt: ["mari", "epoux", "le conjoint"] },
          { id: "guin",     hy: "կին",      ph: "kin",       fr: "la femme", alt: ["femme", "epouse"] },
          { id: "ënguer",   hy: "ընկեր",    ph: "ënker",     fr: "l'ami", alt: ["ami", "copain"] },
          { id: "ënguerouhi", hy: "ընկերուհի", ph: "ënkerouhi", fr: "l'amie", alt: ["amie", "copine"] }
        ]
      },
      {
        id: "u5l3", title: "Parler de sa famille",
        items: [
          { id: "ëndanik-medz", hy: "Ընտանիքս մեծ է", ph: "ëntanik's mets e", fr: "Ma famille est grande" },
          { id: "yergou-zavag", hy: "Երկու երեխա ունեմ", ph: "yerkou yerekha ounem", fr: "J'ai deux enfants" },
          { id: "koyr-ounis", hy: "Քույր ունե՞ս",  ph: "k'ouyr ounes",  fr: "As-tu une sœur ?" },
          { id: "mayrs-hay", hy: "Մայրս հայ է",    ph: "mayrs hay e",   fr: "Ma mère est arménienne" },
          { id: "ënguers-e", hy: "Սա ընկերս է",    ph: "sa ënkers e",   fr: "C'est mon ami" }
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
          { id: "hats",   hy: "հաց",    ph: "hats'",   fr: "le pain", alt: ["pain"] },
          { id: "tchour", hy: "ջուր",   ph: "djour",   fr: "l'eau", alt: ["eau"] },
          { id: "kini",   hy: "գինի",   ph: "gini",    fr: "le vin", alt: ["vin"] },
          { id: "sourtch", hy: "սուրճ", ph: "sourtch", fr: "le café", alt: ["cafe"] },
          { id: "tey",    hy: "թեյ",    ph: "t'ey",    fr: "le thé", alt: ["the"] },
          { id: "gat",    hy: "կաթ",    ph: "kat'",    fr: "le lait", alt: ["lait"] },
          { id: "banir",  hy: "պանիր",  ph: "panir",   fr: "le fromage", alt: ["fromage"] },
          { id: "mis",    hy: "միս",    ph: "mis",     fr: "la viande", alt: ["viande"] },
          { id: "tsoug",  hy: "ձուկ",   ph: "dzouk",   fr: "le poisson", alt: ["poisson"] },
          { id: "mirk",   hy: "միրգ",   ph: "mirg",    fr: "le fruit", alt: ["fruit", "fruits"] }
        ]
      },
      {
        id: "u6l2", title: "C'est bon !",
        items: [
          { id: "hamov",  hy: "համով",    ph: "hamov",     fr: "délicieux", alt: ["bon", "savoureux"] },
          { id: "kaghtsër", hy: "քաղցր",  ph: "k'aghts'r", fr: "sucré" },
          { id: "agh",    hy: "աղ",       ph: "agh",       fr: "le sel", alt: ["sel"] },
          { id: "anouch-ëlla", hy: "Բարի ախորժակ", ph: "bari akhorjak", fr: "Bon appétit", lit: "bon appétit" },
          { id: "guenatset", hy: "Կենա՛ցդ", ph: "kenats'd", fr: "À ta santé !", alt: ["sante", "tchin tchin"], tip: "Le toast qu'on entend à toutes les tables arméniennes." },
          { id: "chad-hamov-er", hy: "Շատ համով էր", ph: "chat hamov er", fr: "C'était très bon" }
        ]
      },
      {
        id: "u6l3", title: "Commander",
        items: [
          { id: "oudel", hy: "ուտել",   ph: "outel",   fr: "manger" },
          { id: "khëmel", hy: "խմել",   ph: "khmel",   fr: "boire" },
          { id: "gouzem", hy: "Ուզում եմ", ph: "ouzoum em", fr: "Je voudrais", alt: ["je veux"] },
          { id: "tchour-gouzem", hy: "Ջուր եմ ուզում", ph: "djour em ouzoum", fr: "Je voudrais de l'eau" },
          { id: "anoti-em", hy: "Քաղցած եմ", ph: "k'aghtsats em", fr: "J'ai faim" },
          { id: "dzarav-em", hy: "Ծարավ եմ", ph: "tsarav em", fr: "J'ai soif" }
        ]
      }
    ]
  }
,
  // ===========================================================================
  {
    id: "u7", num: 7, title: "Poser des questions", hy: "Հարցեր", emoji: "❓",
    intro: "Les huit mots qui permettent de relancer n'importe quelle conversation.",
    lessons: [
      {
        id: "u7l1", title: "Les mots interrogatifs",
        items: [
          { id: "intch",    hy: "Ի՞նչ",      ph: "intch",     fr: "Quoi", alt: ["que", "qu est ce que"] },
          { id: "ov",       hy: "Ո՞վ",       ph: "ov",        fr: "Qui" },
          { id: "our",      hy: "Որտե՞ղ",    ph: "vortegh",   fr: "Où" },
          { id: "yerp",     hy: "Ե՞րբ",      ph: "yerb",      fr: "Quand" },
          { id: "intchou",  hy: "Ինչո՞ւ",    ph: "intchou",   fr: "Pourquoi" },
          { id: "intchbes", hy: "Ինչպե՞ս",   ph: "intchpes",  fr: "Comment" },
          { id: "kani",     hy: "Քանի՞",     ph: "k'ani",     fr: "Combien" },
          { id: "vor",      hy: "Ո՞ր",       ph: "vor",       fr: "Lequel", alt: ["quel"] }
        ]
      },
      {
        id: "u7l2", title: "Vraies questions",
        items: [
          { id: "intch-e-asiga", hy: "Սա ի՞նչ է", ph: "sa intch e", fr: "Qu'est-ce que c'est ?", alt: ["c est quoi ca", "qu est ce que c est"] },
          { id: "our-es",   hy: "Որտե՞ղ ես",      ph: "vortegh es",   fr: "Où es-tu ?" },
          { id: "ov-e-an",  hy: "Ո՞վ է նա",       ph: "ov e na",      fr: "Qui est-ce ?", alt: ["qui est il", "qui est elle"] },
          { id: "yerp-gou-kas", hy: "Ե՞րբ ես գալու", ph: "yerb es galou", fr: "Quand viens-tu ?" },
          { id: "intchou-ayt", hy: "Ինչո՞ւ ոչ",  ph: "intchou votch", fr: "Pourquoi pas ?" },
          { id: "gërnas-okhnel", hy: "Կարո՞ղ ես օգնել ինձ", ph: "karogh es ognel indz", fr: "Peux-tu m'aider ?" }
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
          { id: "d1", hy: "Երկուշաբթի",  ph: "yerkouchabt'i",   fr: "lundi" },
          { id: "d2", hy: "Երեքշաբթի",   ph: "yerek'chabt'i",   fr: "mardi" },
          { id: "d3", hy: "Չորեքշաբթի",  ph: "tchorek'chabt'i", fr: "mercredi" },
          { id: "d4", hy: "Հինգշաբթի",   ph: "hingchabt'i",     fr: "jeudi" },
          { id: "d5", hy: "Ուրբաթ",      ph: "ourbat'",         fr: "vendredi" },
          { id: "d6", hy: "Շաբաթ",       ph: "chabat'",         fr: "samedi" },
          { id: "d7", hy: "Կիրակի",      ph: "kiraki",          fr: "dimanche" }
        ]
      },
      {
        id: "u8l2", title: "Hier, aujourd'hui, demain",
        items: [
          { id: "aysor",  hy: "այսօր",    ph: "aysor",   fr: "aujourd'hui" },
          { id: "vaghë",  hy: "վաղը",     ph: "vaghë",   fr: "demain" },
          { id: "yerek",  hy: "երեկ",     ph: "yerek",   fr: "hier" },
          { id: "hima",   hy: "հիմա",     ph: "hima",    fr: "maintenant" },
          { id: "michd",  hy: "միշտ",     ph: "micht",   fr: "toujours" },
          { id: "yerpek", hy: "երբեք",    ph: "yerbek'", fr: "jamais" },
          { id: "aravod", hy: "առավոտ",   ph: "aravot",  fr: "le matin", alt: ["matin"] },
          { id: "guesor", hy: "կեսօր",    ph: "kesor",   fr: "midi" },
          { id: "irigoun", hy: "երեկո",   ph: "yereko",  fr: "le soir", alt: ["soir"] },
          { id: "kicher", hy: "գիշեր",    ph: "gicher",  fr: "la nuit", alt: ["nuit"] }
        ]
      },
      {
        id: "u8l3", title: "Quelle heure ?",
        items: [
          { id: "jamë-kanisn", hy: "Ժամը քանի՞սն է", ph: "jamë k'anisn e", fr: "Quelle heure est-il ?" },
          { id: "aysor-ourpat", hy: "Այսօր ուրբաթ է", ph: "aysor ourbat' e", fr: "Aujourd'hui c'est vendredi" },
          { id: "vaghë-gou-kam", hy: "Վաղը կգամ", ph: "vaghë kgam", fr: "Je viens demain" },
          { id: "chapat", hy: "շաբաթ", ph: "chabat'", fr: "la semaine", alt: ["semaine"], tip: "Même mot que « samedi » : le contexte fait la différence." },
          { id: "amis", hy: "ամիս", ph: "amis", fr: "le mois", alt: ["mois"] },
          { id: "dari", hy: "տարի", ph: "tari", fr: "l'année", alt: ["annee", "an"] }
        ]
      }
    ]
  },

  // ===========================================================================
  {
    id: "u9", num: 9, title: "En ville", hy: "Քաղաքում", emoji: "🏙️",
    intro: "Se repérer, demander son chemin, acheter quelque chose.",
    lessons: [
      {
        id: "u9l1", title: "Les lieux",
        items: [
          { id: "kaghak",  hy: "քաղաք",      ph: "k'aghak'",      fr: "la ville", alt: ["ville"] },
          { id: "doun",    hy: "տուն",       ph: "toun",          fr: "la maison", alt: ["maison"] },
          { id: "poghots", hy: "փողոց",      ph: "p'oghots'",     fr: "la rue", alt: ["rue"] },
          { id: "khanout", hy: "խանութ",     ph: "khanout'",      fr: "le magasin", alt: ["magasin", "boutique"] },
          { id: "chouga",  hy: "շուկա",      ph: "chouka",        fr: "le marché", alt: ["marche"] },
          { id: "tbrots",  hy: "դպրոց",      ph: "dprots'",       fr: "l'école", alt: ["ecole"] },
          { id: "yegeghetsi", hy: "եկեղեցի", ph: "yekeghets'i",   fr: "l'église", alt: ["eglise"] },
          { id: "hivantanots", hy: "հիվանդանոց", ph: "hivandanots'", fr: "l'hôpital", alt: ["hopital"] },
          { id: "gayaran", hy: "կայարան",    ph: "kayaran",       fr: "la gare", alt: ["gare"] },
          { id: "otagayan", hy: "օդանավակայան", ph: "odanavakayan", fr: "l'aéroport", alt: ["aeroport"] }
        ]
      },
      {
        id: "u9l2", title: "Demander son chemin",
        items: [
          { id: "our-e-gayaran", hy: "Որտե՞ղ է կայարանը", ph: "vortegh e kayaranë", fr: "Où est la gare ?" },
          { id: "tsakh",  hy: "ձախ",     ph: "dzakh",    fr: "gauche", alt: ["a gauche"] },
          { id: "atch",   hy: "աջ",      ph: "adj",      fr: "droite", alt: ["a droite"] },
          { id: "oughigh", hy: "ուղիղ",  ph: "oughigh",  fr: "tout droit" },
          { id: "mod",    hy: "մոտ",     ph: "mot",      fr: "près", alt: ["pres", "proche"] },
          { id: "herou",  hy: "հեռու",   ph: "herou",    fr: "loin" },
          { id: "hos",    hy: "այստեղ",  ph: "aystegh",  fr: "ici" },
          { id: "hon",    hy: "այնտեղ",  ph: "ayntegh",  fr: "là-bas", alt: ["la bas", "la", "la-bas"] }
        ]
      },
      {
        id: "u9l3", title: "Acheter",
        items: [
          { id: "vorkan-e", hy: "Ի՞նչ արժե", ph: "intch arje", fr: "Combien ça coûte ?", alt: ["c est combien", "combien ca coute"] },
          { id: "chad-sough", hy: "Շատ թանկ է", ph: "chat t'ank e", fr: "C'est très cher" },
          { id: "ajan",   hy: "էժան",       ph: "ejan",       fr: "pas cher", alt: ["bon marche"] },
          { id: "gouzem-asiga", hy: "Սա ուզում եմ", ph: "sa ouzoum em", fr: "Je voudrais celui-ci", alt: ["je veux ca", "je voudrais ca"] },
          { id: "tram",   hy: "դրամ",       ph: "dram",       fr: "l'argent", alt: ["argent"], tip: "C'est aussi le nom de la monnaie d'Arménie." }
        ]
      }
    ]
  },

  // ===========================================================================
  {
    id: "u10", num: 10, title: "Dire ce qu'on ressent", hy: "Զգացմունքներ", emoji: "💛",
    intro: "Les adjectifs du quotidien, et les mots du cœur.",
    lessons: [
      {
        id: "u10l1", title: "Bon, mauvais, grand, petit",
        items: [
          { id: "lav",      hy: "լավ",      ph: "lav",         fr: "bon", alt: ["bien"] },
          { id: "kech",     hy: "վատ",      ph: "vat",         fr: "mauvais" },
          { id: "medz",     hy: "մեծ",      ph: "mets",        fr: "grand" },
          { id: "bzdig",    hy: "փոքր",     ph: "p'ok'r",      fr: "petit" },
          { id: "keghetsig", hy: "գեղեցիկ", ph: "geghets'ik",  fr: "beau", alt: ["belle", "joli"] },
          { id: "nor",      hy: "նոր",      ph: "nor",         fr: "nouveau", alt: ["neuf"] },
          { id: "hin",      hy: "հին",      ph: "hin",         fr: "vieux", alt: ["ancien"] },
          { id: "dak",      hy: "տաք",      ph: "tak'",        fr: "chaud" },
          { id: "pagh",     hy: "սառը",     ph: "sarë",        fr: "froid" },
          { id: "chad",     hy: "շատ",      ph: "chat",        fr: "très", alt: ["beaucoup"] }
        ]
      },
      {
        id: "u10l2", title: "Comment je me sens",
        items: [
          { id: "ourakh",   hy: "ուրախ",    ph: "ourakh",    fr: "joyeux", alt: ["content", "heureux"] },
          { id: "dëkhour",  hy: "տխուր",    ph: "tkhour",    fr: "triste" },
          { id: "hoknadz",  hy: "հոգնած",   ph: "hognats",   fr: "fatigué" },
          { id: "hivant",   hy: "հիվանդ",   ph: "hivand",    fr: "malade" },
          { id: "chad-ourakh-em", hy: "Շատ ուրախ եմ", ph: "chat ourakh em", fr: "Je suis très heureux" },
          { id: "hoknadz-em", hy: "Հոգնած եմ", ph: "hognats em", fr: "Je suis fatigué" },
          { id: "lav-chem", hy: "Լավ չեմ",  ph: "lav tchem", fr: "Je ne vais pas bien" }
        ]
      },
      {
        id: "u10l3", title: "Les mots du cœur",
        items: [
          { id: "gë-sirem", hy: "Սիրում եմ", ph: "siroum em",  fr: "J'aime" },
          { id: "sirem-kez", hy: "Սիրում եմ քեզ", ph: "siroum em k'ez", fr: "Je t'aime" },
          { id: "chad-sirem-kez", hy: "Շատ եմ սիրում քեզ", ph: "chat em siroum k'ez", fr: "Je t'aime beaucoup" },
          { id: "sird",     hy: "սիրտ",     ph: "sirt",      fr: "le cœur", alt: ["coeur"] },
          { id: "hogi",     hy: "հոգի",     ph: "hogi",      fr: "l'âme", alt: ["ame"] },
          { id: "dzënount-pari", hy: "Տարեդարձդ շնորհավոր", ph: "taredardzd chnorhavor", fr: "Joyeux anniversaire" }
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
          { id: "ëllal",   hy: "լինել",      ph: "linel",       fr: "être" },
          { id: "ounenal", hy: "ունենալ",    ph: "ounenal",     fr: "avoir" },
          { id: "yertal",  hy: "գնալ",       ph: "gnal",        fr: "aller", alt: ["partir"] },
          { id: "kal",     hy: "գալ",        ph: "gal",         fr: "venir" },
          { id: "desnel",  hy: "տեսնել",     ph: "tesnel",      fr: "voir" },
          { id: "ësel",    hy: "ասել",       ph: "asel",        fr: "dire" },
          { id: "khosil",  hy: "խոսել",      ph: "khosel",      fr: "parler" },
          { id: "kidnal",  hy: "իմանալ",     ph: "imanal",      fr: "savoir" },
          { id: "ouzel",   hy: "ուզել",      ph: "ouzel",       fr: "vouloir" },
          { id: "gërnal",  hy: "կարողանալ",  ph: "karoghanal",  fr: "pouvoir" }
        ]
      },
      {
        id: "u11l2", title: "Je, tu, il",
        items: [
          { id: "kidem",    hy: "Գիտեմ",       ph: "gitem",       fr: "Je sais" },
          { id: "tchem-kider", hy: "Չգիտեմ",   ph: "tchgitem",    fr: "Je ne sais pas" },
          { id: "gertam",   hy: "Գնում եմ",    ph: "gnoum em",    fr: "J'y vais", alt: ["je vais", "je pars"] },
          { id: "gou-kam",  hy: "Գալիս եմ",    ph: "galis em",    fr: "Je viens" },
          { id: "gouzem-yertal", hy: "Ուզում եմ գնալ", ph: "ouzoum em gnal", fr: "Je veux partir" },
          { id: "gërnam",   hy: "Կարող եմ",    ph: "karogh em",   fr: "Je peux" },
          { id: "tchëm-gërnar", hy: "Չեմ կարող", ph: "tchem karogh", fr: "Je ne peux pas" },
          { id: "ounim",    hy: "Ունեմ",       ph: "ounem",       fr: "J'ai" },
          { id: "tchounim",  hy: "Չունեմ",     ph: "tchounem",    fr: "Je n'ai pas" }
        ]
      }
    ]
  },

  // ===========================================================================
  {
    id: "u12", num: 12, title: "Tenir une conversation", hy: "Խոսակցություն", emoji: "💬",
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
      { who: "A", hy: "Բարև, ինչպե՞ս ես", ph: "barev, intchpes es", fr: "Bonjour, comment vas-tu ?" },
      { who: "B", hy: "Լավ եմ, շնորհակալ եմ", ph: "lav em, chnorhakal em", fr: "Je vais bien, merci",
        wrong: [
          { hy: "Ցտեսություն", ph: "ts'tesout'youn", fr: "Au revoir" },
          { hy: "Քաղցած եմ", ph: "k'aghtsats em", fr: "J'ai faim" }
        ] },
      { who: "A", hy: "Անունդ ի՞նչ է", ph: "anound intch e", fr: "Comment t'appelles-tu ?" },
      { who: "B", hy: "Անունս {NOM} է", ph: "anouns {NOM} e", fr: "Je m'appelle {NOM}",
        wrong: [
          { hy: "Քսան տարեկան եմ", ph: "k'san tarekan em", fr: "J'ai vingt ans" },
          { hy: "Որտե՞ղ ես", ph: "vortegh es", fr: "Où es-tu ?" }
        ] },
      { who: "A", hy: "Որտեղի՞ց ես", ph: "vorteghits es", fr: "D'où viens-tu ?" },
      { who: "B", hy: "Ֆրանսիայից եմ, Փարիզից", ph: "fransiayits em, p'arizits", fr: "Je viens de France, de Paris",
        wrong: [
          { hy: "Շնորհակալ եմ", ph: "chnorhakal em", fr: "Merci" },
          { hy: "Հինգ", ph: "hing", fr: "Cinq" }
        ] },
      { who: "A", hy: "Ուրախ եմ ծանոթանալու", ph: "ourakh em tsanot'analou", fr: "Enchanté !" },
      { who: "B", hy: "Ես էլ, շատ ուրախ եմ", ph: "yes el, chat ourakh em", fr: "Moi aussi, très heureux",
        wrong: [
          { hy: "Չգիտեմ", ph: "tchgitem", fr: "Je ne sais pas" },
          { hy: "Բարի գիշեր", ph: "bari gicher", fr: "Bonne nuit" }
        ] }
    ]
  },
  d2: {
    title: "Au café", emoji: "☕",
    lines: [
      { who: "A", hy: "Բարև ձեզ, ի՞նչ եք ուզում", ph: "barev dzez, intch ek' ouzoum", fr: "Bonjour, que désirez-vous ?" },
      { who: "B", hy: "Երկու սուրճ, խնդրում եմ", ph: "yerkou sourtch, khndroum em", fr: "Deux cafés, s'il vous plaît",
        wrong: [
          { hy: "Ո՞վ է նա", ph: "ov e na", fr: "Qui est-ce ?" },
          { hy: "Հոգնած եմ", ph: "hognats em", fr: "Je suis fatigué" }
        ] },
      { who: "A", hy: "Հաց ուզու՞մ եք", ph: "hats' ouzoum ek'", fr: "Voulez-vous du pain ?" },
      { who: "B", hy: "Այո, խնդրում եմ", ph: "ayo, khndroum em", fr: "Oui, s'il vous plaît",
        wrong: [
          { hy: "Որտե՞ղ է կայարանը", ph: "vortegh e kayaranë", fr: "Où est la gare ?" },
          { hy: "Տասը", ph: "tasë", fr: "Dix" }
        ] },
      { who: "A", hy: "Հրամմեցե՛ք։ Բարի ախորժակ", ph: "hrammets'ek'. bari akhorjak", fr: "Voilà. Bon appétit !" },
      { who: "B", hy: "Շատ շնորհակալ եմ", ph: "chat chnorhakal em", fr: "Merci beaucoup",
        wrong: [
          { hy: "Չեմ հասկանում", ph: "tchem haskanoum", fr: "Je ne comprends pas" },
          { hy: "Վատ է", ph: "vat e", fr: "C'est mauvais" }
        ] },
      { who: "A", hy: "Համո՞վ էր", ph: "hamov er", fr: "C'était bon ?" },
      { who: "B", hy: "Շատ համով էր, շնորհակալ եմ", ph: "chat hamov er, chnorhakal em", fr: "C'était très bon, merci",
        wrong: [
          { hy: "Ծարավ եմ", ph: "tsarav em", fr: "J'ai soif" },
          { hy: "Ի՞նչ արժե", ph: "intch arje", fr: "Combien ça coûte ?" }
        ] }
    ]
  },
  d3: {
    title: "Chez la famille", emoji: "🏡",
    lines: [
      { who: "A", hy: "Բարի լույս։ Ինչպե՞ս ես այսօր", ph: "bari louys. intchpes es aysor", fr: "Bonjour. Comment vas-tu aujourd'hui ?" },
      { who: "B", hy: "Շատ լավ եմ, շնորհակալ եմ", ph: "chat lav em, chnorhakal em", fr: "Je vais très bien, merci",
        wrong: [
          { hy: "Հինգշաբթի", ph: "hingchabt'i", fr: "Jeudi" },
          { hy: "Այնտեղ է", ph: "ayntegh e", fr: "C'est là-bas" }
        ] },
      { who: "A", hy: "Ընտանիքդ ինչպե՞ս է", ph: "ëntanik'd intchpes e", fr: "Comment va ta famille ?" },
      { who: "B", hy: "Լավ են։ Երկու երեխա ունեմ", ph: "lav en. yerkou yerekha ounem", fr: "Ils vont bien. J'ai deux enfants",
        wrong: [
          { hy: "Ջուր եմ ուզում", ph: "djour em ouzoum", fr: "Je voudrais de l'eau" },
          { hy: "Շատ թանկ է", ph: "chat t'ank e", fr: "C'est très cher" }
        ] },
      { who: "A", hy: "Մայրդ այստե՞ղ է", ph: "mayrd aystegh e", fr: "Ta mère est ici ?" },
      { who: "B", hy: "Ոչ, տանն է", ph: "votch, tann e", fr: "Non, elle est à la maison",
        wrong: [
          { hy: "Այո, շնորհակալ եմ", ph: "ayo, chnorhakal em", fr: "Oui, merci" },
          { hy: "Կենա՛ցդ", ph: "kenats'd", fr: "À ta santé !" }
        ] },
      { who: "A", hy: "Վաղը կգա՞ս", ph: "vaghë kgas", fr: "Tu viens demain ?" },
      { who: "B", hy: "Այո, վաղը կգամ", ph: "ayo, vaghë kgam", fr: "Oui, je viens demain",
        wrong: [
          { hy: "Որտե՞ղ ես", ph: "vortegh es", fr: "Où es-tu ?" },
          { hy: "Չեմ կարողանում խոսել", ph: "tchem karoghanoum khosel", fr: "Je ne peux pas parler" }
        ] }
    ]
  },
  d4: {
    title: "Dans la rue", emoji: "🧭",
    lines: [
      { who: "A", hy: "Կներե՛ս, կարո՞ղ ես օգնել ինձ", ph: "kneres, karogh es ognel indz", fr: "Pardon, peux-tu m'aider ?" },
      { who: "B", hy: "Այո, հաճույքով", ph: "ayo, hatchouyk'ov", fr: "Oui, avec plaisir",
        wrong: [
          { hy: "Ոչ, տխուր եմ", ph: "votch, tkhour em", fr: "Non, je suis triste" },
          { hy: "Երեք հաց", ph: "yerek' hats'", fr: "Trois pains" }
        ] },
      { who: "A", hy: "Որտե՞ղ է կայարանը", ph: "vortegh e kayaranë", fr: "Où est la gare ?" },
      { who: "B", hy: "Ուղիղ, հետո աջ", ph: "oughigh, heto adj", fr: "Tout droit, puis à droite",
        wrong: [
          { hy: "Շատ համով էր", ph: "chat hamov er", fr: "C'était très bon" },
          { hy: "Անունս Վազգեն է", ph: "anouns Vazgen e", fr: "Je m'appelle Vazken" }
        ] },
      { who: "A", hy: "Հեռո՞ւ է", ph: "herou e", fr: "C'est loin ?" },
      { who: "B", hy: "Ոչ, շատ մոտ է", ph: "votch, chat mot e", fr: "Non, c'est tout près",
        wrong: [
          { hy: "Այո, քսան տարեկան եմ", ph: "ayo, k'san tarekan em", fr: "Oui, j'ai vingt ans" },
          { hy: "Կիրակի", ph: "kiraki", fr: "Dimanche" }
        ] },
      { who: "A", hy: "Շնորհակալ եմ, ցտեսություն", ph: "chnorhakal em, ts'tesout'youn", fr: "Merci, au revoir" },
      { who: "B", hy: "Ցտեսություն, բարի օր", ph: "ts'tesout'youn, bari or", fr: "Au revoir, bonne journée",
        wrong: [
          { hy: "Բարի գիշեր", ph: "bari gicher", fr: "Bonne nuit" },
          { hy: "Չգիտեմ", ph: "tchgitem", fr: "Je ne sais pas" }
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
