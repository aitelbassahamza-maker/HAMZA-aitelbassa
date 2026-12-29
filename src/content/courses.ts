import type { Locale } from '@/lib/i18n/config';

type L = Record<Locale, string>;
type LL = Record<Locale, string[]>;
const l = (fr: string, ar: string, en: string): L => ({ fr, ar, en });

/** First version of the library. It is copied into the database once; administrators edit it from there. */
export type CourseSeed = {
  id: string; icon: string; title: L; description: L; objectives: LL;
  lessons: { title: L; minutes: number; body: L }[];
  resource: { title: L; items: LL };
};

export const courses: CourseSeed[] = [
  {
    id: 'transition-digitale', icon: 'compass',
    title: l('Introduction à la transition digitale', 'مدخل إلى التحول الرقمي', 'Introduction to digital transformation'),
    description: l('Comprendre ce que le digital peut apporter à votre activité, et par quoi commencer.', 'فهم ما يمكن أن يقدمه الرقمي لنشاطكم ومن أين تبدؤون.', 'Understand what digital can bring to your business, and where to start.'),
    objectives: {
      fr: ['Savoir à quoi sert chaque outil', 'Choisir un premier objectif', 'Éviter les dépenses inutiles'],
      ar: ['معرفة دور كل أداة', 'اختيار هدف أول', 'تجنب المصاريف غير الضرورية'],
      en: ['Know what each tool is for', 'Choose a first goal', 'Avoid unnecessary spending'],
    },
    lessons: [
      { title: l('Ce que le digital change pour vous', 'ما الذي يغيّره الرقمي بالنسبة إليكم', 'What digital changes for you'), minutes: 4, body: l(
        'Le digital ne remplace pas votre savoir-faire. Il le montre à plus de monde.\n\nAujourd’hui, beaucoup de clients regardent leur téléphone avant d’acheter. Ils veulent voir une photo, un prix et un moyen de vous joindre. Si ces trois choses existent en ligne, vous pouvez vendre à quelqu’un qui n’est jamais passé devant votre atelier.\n\nCommencez petit : une page, un numéro WhatsApp et cinq bonnes photos suffisent pour le premier mois.',
        'الرقمي لا يعوّض حرفتكم، بل يُظهرها لعدد أكبر من الناس.\n\nاليوم ينظر كثير من الزبناء إلى هواتفهم قبل الشراء. يريدون رؤية صورة وثمن ووسيلة للاتصال بكم. إذا توفرت هذه الأشياء الثلاثة على الإنترنت، يمكنكم البيع لشخص لم يمر يوماً أمام ورشتكم.\n\nابدؤوا بخطوة صغيرة: صفحة ورقم واتساب وخمس صور جيدة تكفي للشهر الأول.',
        'Digital does not replace your craft. It shows it to more people.\n\nToday many customers look at their phone before buying. They want to see a photo, a price and a way to reach you. If those three things exist online, you can sell to someone who has never walked past your workshop.\n\nStart small: one page, one WhatsApp number and five good photos are enough for the first month.') },
      { title: l('Choisir un seul objectif', 'اختيار هدف واحد', 'Choose a single goal'), minutes: 4, body: l(
        'Vouloir tout faire en même temps fatigue et décourage. Choisissez un objectif pour les trois prochains mois.\n\nExemples : recevoir dix commandes par WhatsApp, faire connaître un nouveau produit, attirer des visiteurs pendant les vacances.\n\nÉcrivez cet objectif avec un chiffre et une date. Montrez-le aux membres de la coopérative. Chaque semaine, demandez-vous : ce que nous avons fait nous rapproche-t-il de cet objectif ?',
        'القيام بكل شيء في آن واحد متعب ومحبط. اختاروا هدفاً واحداً للأشهر الثلاثة القادمة.\n\nأمثلة: التوصل بعشر طلبات عبر واتساب، التعريف بمنتج جديد، جذب الزوار خلال العطلة.\n\nاكتبوا الهدف مع رقم وتاريخ، وأطلعوا عليه أعضاء التعاونية. واسألوا أنفسكم كل أسبوع: هل يقربنا ما قمنا به من هذا الهدف؟',
        'Trying to do everything at once is tiring and discouraging. Choose one goal for the next three months.\n\nExamples: receive ten orders by WhatsApp, launch a new product, attract visitors during the holidays.\n\nWrite this goal with a number and a date. Show it to the members of the cooperative. Every week, ask yourselves: does what we did bring us closer to this goal?') },
      { title: l('Qui fait quoi dans l’équipe', 'توزيع المهام داخل الفريق', 'Who does what in the team'), minutes: 5, body: l(
        'Le digital demande peu de temps si le travail est partagé.\n\nUne personne prend les photos. Une autre prépare les textes. Une troisième répond aux messages. Dans une petite structure, la même personne peut tout faire, mais à des moments fixes : par exemple le lundi pour préparer, et quinze minutes par jour pour répondre.\n\nGardez les mots de passe dans un carnet rangé en lieu sûr. Au moins deux personnes doivent y avoir accès.',
        'لا يتطلب الرقمي وقتاً كبيراً إذا وُزّع العمل.\n\nشخص يلتقط الصور، وآخر يحضّر النصوص، وثالث يجيب عن الرسائل. في وحدة صغيرة يمكن لشخص واحد القيام بكل ذلك، لكن في أوقات محددة: الاثنين للتحضير مثلاً، وخمس عشرة دقيقة كل يوم للرد.\n\nاحتفظوا بكلمات السر في دفتر بمكان آمن، على أن يصل إليه شخصان على الأقل.',
        'Digital takes little time when the work is shared.\n\nOne person takes the photos. Another prepares the texts. A third replies to messages. In a small structure the same person can do it all, but at fixed times: for example Monday to prepare, and fifteen minutes a day to reply.\n\nKeep passwords in a notebook stored in a safe place. At least two people should have access to it.') },
    ],
    resource: { title: l('Ma feuille de route des 30 premiers jours', 'خطتي للثلاثين يوماً الأولى', 'My roadmap for the first 30 days'), items: {
      fr: ['Écrire notre objectif avec un chiffre et une date', 'Choisir la personne responsable', 'Prendre cinq bonnes photos de produits', 'Créer ou mettre à jour notre page', 'Afficher notre numéro WhatsApp partout', 'Publier deux fois par semaine', 'Faire le point à la fin du mois'],
      ar: ['كتابة هدفنا مع رقم وتاريخ', 'اختيار الشخص المسؤول', 'التقاط خمس صور جيدة للمنتجات', 'إنشاء صفحتنا أو تحيينها', 'إظهار رقم واتساب في كل مكان', 'النشر مرتين في الأسبوع', 'تقييم النتائج في نهاية الشهر'],
      en: ['Write our goal with a number and a date', 'Choose the person in charge', 'Take five good product photos', 'Create or update our page', 'Show our WhatsApp number everywhere', 'Post twice a week', 'Review at the end of the month'] } },
  },
  {
    id: 'reseaux-sociaux', icon: 'messages',
    title: l('Gérer ses réseaux sociaux', 'تدبير شبكات التواصل الاجتماعي', 'Social media management'),
    description: l('Créer une page qui inspire confiance et publier régulièrement sans y passer ses journées.', 'إنشاء صفحة تبعث على الثقة والنشر بانتظام دون قضاء اليوم كله في ذلك.', 'Create a page people trust and post regularly without spending your days on it.'),
    objectives: {
      fr: ['Compléter une page professionnelle', 'Savoir quoi publier', 'Préparer une semaine à l’avance'],
      ar: ['إتمام صفحة مهنية', 'معرفة ما يُنشر', 'التحضير لأسبوع مسبقاً'],
      en: ['Complete a business page', 'Know what to post', 'Prepare a week in advance'],
    },
    lessons: [
      { title: l('Une page complète', 'صفحة مكتملة', 'A complete page'), minutes: 5, body: l(
        'Utilisez une page professionnelle, pas un profil personnel. Elle est gratuite et permet de voir les statistiques et de faire de la publicité.\n\nRemplissez tout : photo de profil (votre logo), photo de couverture (vos produits ou votre équipe), adresse, téléphone, horaires, et une phrase qui dit ce que vous faites et où.\n\nExemple : « Coopérative de femmes à Azilal. Tapis en laine tissés à la main. Commandes par WhatsApp. »',
        'استعملوا صفحة مهنية وليس حساباً شخصياً. هي مجانية وتتيح رؤية الإحصائيات والقيام بالإعلانات.\n\nاملؤوا كل شيء: صورة الصفحة (شعاركم)، صورة الغلاف (منتجاتكم أو فريقكم)، العنوان، الهاتف، أوقات العمل، وجملة تقول ماذا تفعلون وأين.\n\nمثال: «تعاونية نسائية بأزيلال. زرابي من الصوف منسوجة يدوياً. الطلب عبر واتساب.»',
        'Use a business page, not a personal profile. It is free and lets you see statistics and advertise.\n\nFill in everything: profile photo (your logo), cover photo (your products or your team), address, phone, opening hours, and one sentence that says what you do and where.\n\nExample: “Women’s cooperative in Azilal. Hand-woven wool rugs. Orders on WhatsApp.”') },
      { title: l('Quatre idées qui marchent toujours', 'أربع أفكار ناجحة دائماً', 'Four ideas that always work'), minutes: 5, body: l(
        'Quand vous ne savez pas quoi publier, choisissez l’une de ces idées.\n\n1. Le produit : une belle photo, le prix, comment commander.\n2. La fabrication : les mains au travail, les étapes, les outils.\n3. Les personnes : une membre de la coopérative raconte son métier.\n4. Le conseil : comment utiliser, conserver ou entretenir le produit.\n\nAlternez-les. Si vous ne parlez que de prix, les gens se lassent.',
        'عندما لا تعرفون ماذا تنشرون، اختاروا إحدى هذه الأفكار.\n\n1. المنتج: صورة جميلة والثمن وطريقة الطلب.\n2. الصنع: الأيدي أثناء العمل والمراحل والأدوات.\n3. الأشخاص: عضوة من التعاونية تحكي عن حرفتها.\n4. النصيحة: كيفية استعمال المنتج أو حفظه أو العناية به.\n\nنوّعوا بينها، فالحديث عن الأثمنة فقط يُملّ المتابعين.',
        'When you do not know what to post, choose one of these ideas.\n\n1. The product: a beautiful photo, the price, how to order.\n2. The making: hands at work, the steps, the tools.\n3. The people: a member of the cooperative talks about her craft.\n4. The tip: how to use, store or care for the product.\n\nAlternate them. If you only talk about prices, people get bored.') },
      { title: l('Préparer sa semaine en une heure', 'تحضير الأسبوع في ساعة', 'Prepare your week in one hour'), minutes: 4, body: l(
        'Bloquez une heure, toujours le même jour.\n\nChoisissez deux ou trois photos. Écrivez les textes avec le Studio de la plateforme, puis relisez-les : le prix est-il juste ? Le numéro est-il correct ?\n\nProgrammez les publications avec Meta Business Suite, l’outil gratuit de Facebook et Instagram. Le reste de la semaine, vous n’avez plus qu’à répondre aux messages.',
        'خصصوا ساعة واحدة في اليوم نفسه من كل أسبوع.\n\nاختاروا صورتين أو ثلاثاً. اكتبوا النصوص باستوديو المنصة ثم راجعوها: هل الثمن صحيح؟ هل الرقم صحيح؟\n\nبرمجوا المنشورات عبر Meta Business Suite، الأداة المجانية لفيسبوك وإنستغرام. وفي بقية الأسبوع يكفيكم الرد على الرسائل.',
        'Set aside one hour, always on the same day.\n\nChoose two or three photos. Write the texts with the platform’s Studio, then read them again: is the price right? Is the number correct?\n\nSchedule the posts with Meta Business Suite, the free tool for Facebook and Instagram. For the rest of the week you only have to reply to messages.') },
    ],
    resource: { title: l('Vérifier une publication avant de l’envoyer', 'مراجعة المنشور قبل نشره', 'Check a post before sending it'), items: {
      fr: ['La photo est claire et le produit bien visible', 'Le nom du produit est écrit', 'Le prix est indiqué', 'Le lieu ou la livraison est indiqué', 'Le numéro WhatsApp est correct', 'Le texte a été relu par une autre personne'],
      ar: ['الصورة واضحة والمنتج ظاهر جيداً', 'اسم المنتج مكتوب', 'الثمن مذكور', 'المكان أو التوصيل مذكور', 'رقم واتساب صحيح', 'راجع النصَّ شخص آخر'],
      en: ['The photo is clear and the product easy to see', 'The product name is written', 'The price is shown', 'The place or delivery is mentioned', 'The WhatsApp number is correct', 'Another person has read the text'] } },
  },
  {
    id: 'canva', icon: 'palette',
    title: l('Canva pour débutants', 'كانفا للمبتدئين', 'Canva for beginners'),
    description: l('Créer une affiche, une étiquette ou une publication propre avec un outil gratuit.', 'إنجاز ملصق أو بطاقة أو منشور أنيق بأداة مجانية.', 'Make a clean poster, label or post with a free tool.'),
    objectives: {
      fr: ['Partir d’un modèle', 'Utiliser ses couleurs', 'Télécharger au bon format'],
      ar: ['الانطلاق من قالب جاهز', 'استعمال ألوانكم', 'التحميل بالصيغة المناسبة'],
      en: ['Start from a template', 'Use your own colours', 'Download in the right format'],
    },
    lessons: [
      { title: l('Premier visuel à partir d’un modèle', 'أول تصميم انطلاقاً من قالب', 'First design from a template'), minutes: 6, body: l(
        'Installez l’application Canva ou ouvrez canva.com, puis créez un compte gratuit.\n\nCherchez « publication Instagram » et choisissez un modèle simple. Touchez la photo pour la remplacer par la vôtre. Touchez le texte pour écrire le nom et le prix.\n\nLes éléments marqués d’une couronne sont payants. Vous pouvez faire un très bon visuel sans eux.',
        'ثبّتوا تطبيق كانفا أو افتحوا canva.com، ثم أنشئوا حساباً مجانياً.\n\nابحثوا عن «منشور إنستغرام» واختاروا قالباً بسيطاً. المسوا الصورة لتعويضها بصورتكم، والمسوا النص لكتابة الاسم والثمن.\n\nالعناصر التي تحمل تاجاً مدفوعة، ويمكنكم إنجاز تصميم جيد جداً من دونها.',
        'Install the Canva app or open canva.com, then create a free account.\n\nSearch for “Instagram post” and choose a simple template. Tap the photo to replace it with yours. Tap the text to write the name and the price.\n\nItems marked with a crown are paid. You can make a very good design without them.') },
      { title: l('Trois règles pour un visuel lisible', 'ثلاث قواعد لتصميم مقروء', 'Three rules for a readable design'), minutes: 4, body: l(
        'Une seule idée par image. Si vous avez trois produits à présenter, faites trois images.\n\nDeux couleurs et deux polices au maximum. Reprenez les couleurs de votre logo.\n\nLaissez de l’espace vide autour du produit. Regardez ensuite votre image en petit sur le téléphone : si vous ne lisez pas le prix, agrandissez-le.',
        'فكرة واحدة في كل صورة. إذا كانت لديكم ثلاثة منتجات، أنجزوا ثلاث صور.\n\nلونان وخطان على الأكثر، مع اعتماد ألوان شعاركم.\n\nاتركوا فراغاً حول المنتج. ثم انظروا إلى الصورة مصغّرة على الهاتف: إذا لم تستطيعوا قراءة الثمن فكبّروه.',
        'One idea per image. If you have three products to show, make three images.\n\nTwo colours and two fonts at most. Use the colours of your logo.\n\nLeave empty space around the product. Then look at your image small on the phone: if you cannot read the price, make it bigger.') },
      { title: l('Télécharger et réutiliser', 'التحميل وإعادة الاستعمال', 'Download and reuse'), minutes: 4, body: l(
        'Pour les réseaux sociaux, téléchargez en PNG ou JPG. Pour l’impression d’une étiquette, choisissez « PDF pour impression ».\n\nGardez votre visuel comme modèle : dupliquez-le, changez la photo et le prix, et le prochain sera prêt en deux minutes.\n\nVos clients vont reconnaître votre style, et c’est exactement le but.',
        'لشبكات التواصل، حمّلوا بصيغة PNG أو JPG. ولطباعة بطاقة، اختاروا «PDF للطباعة».\n\nاحتفظوا بالتصميم كقالب: انسخوه وغيّروا الصورة والثمن، فيصبح التالي جاهزاً في دقيقتين.\n\nسيتعرف زبناؤكم على أسلوبكم، وهذا هو الهدف بالضبط.',
        'For social media, download as PNG or JPG. To print a label, choose “PDF for print”.\n\nKeep your design as a template: duplicate it, change the photo and the price, and the next one is ready in two minutes.\n\nYour customers will recognise your style, and that is exactly the goal.') },
    ],
    resource: { title: l('Ma charte simple', 'هويتي البصرية البسيطة', 'My simple style sheet'), items: {
      fr: ['Notre couleur principale', 'Notre deuxième couleur', 'Notre police pour les titres', 'Notre police pour les textes', 'L’endroit où nous plaçons toujours le logo', 'La phrase qui nous présente'],
      ar: ['لوننا الأساسي', 'لوننا الثاني', 'خط العناوين', 'خط النصوص', 'المكان الثابت للشعار', 'الجملة التي تقدّمنا'],
      en: ['Our main colour', 'Our second colour', 'Our font for titles', 'Our font for text', 'The place where we always put the logo', 'The sentence that introduces us'] } },
  },
  {
    id: 'outils-ia', icon: 'sparkles',
    title: l('Les outils d’IA pour petites entreprises', 'أدوات الذكاء الاصطناعي للمقاولات الصغيرة', 'AI tools for small businesses'),
    description: l('Utiliser l’intelligence artificielle comme une aide à l’écriture, en gardant le dernier mot.', 'استعمال الذكاء الاصطناعي كمساعد في الكتابة مع الاحتفاظ بالكلمة الأخيرة.', 'Use artificial intelligence as a writing helper while keeping the last word.'),
    objectives: {
      fr: ['Comprendre ce que l’IA fait bien', 'Donner de bonnes indications', 'Vérifier avant de publier'],
      ar: ['فهم ما يتقنه الذكاء الاصطناعي', 'إعطاء توجيهات جيدة', 'التحقق قبل النشر'],
      en: ['Understand what AI does well', 'Give good instructions', 'Check before publishing'],
    },
    lessons: [
      { title: l('Une aide, pas une vérité', 'مساعد وليس حقيقة مطلقة', 'A helper, not the truth'), minutes: 4, body: l(
        'L’IA écrit vite et propose des idées. Elle ne connaît pas votre produit et peut se tromper avec assurance.\n\nElle est utile pour : trouver un titre, écrire un premier texte, traduire, proposer des hashtags.\n\nElle ne doit pas décider pour vous : un prix, une vertu médicale, une certification ou une origine. Ces informations viennent de vous.',
        'يكتب الذكاء الاصطناعي بسرعة ويقترح أفكاراً، لكنه لا يعرف منتجكم وقد يخطئ بكل ثقة.\n\nهو مفيد من أجل: إيجاد عنوان، كتابة نص أول، الترجمة، اقتراح وسوم.\n\nولا يجب أن يقرر مكانكم في: الثمن أو الفوائد الصحية أو الشهادات أو المصدر. هذه المعلومات تأتي منكم.',
        'AI writes fast and suggests ideas. It does not know your product and can be wrong with great confidence.\n\nIt is useful to: find a title, write a first text, translate, suggest hashtags.\n\nIt must not decide for you: a price, a health benefit, a certification or an origin. That information comes from you.') },
      { title: l('Bien demander', 'كيف تطلبون بشكل جيد', 'Asking well'), minutes: 5, body: l(
        'Plus vous donnez de détails, meilleur est le texte.\n\nAu lieu de « miel », écrivez : « miel de thym, récolté en juin près d’Azilal, pot de 500 g, 180 MAD, idéal pour offrir ».\n\nPrécisez à qui vous parlez : une mère de famille, un touriste, un restaurant. Le ton change, et le résultat devient plus juste.',
        'كلما أعطيتم تفاصيل أكثر كان النص أفضل.\n\nبدل كلمة «عسل» اكتبوا: «عسل الزعتر، جُني في يونيو قرب أزيلال، قنينة 500 غرام، 180 درهماً، مناسب كهدية».\n\nحددوا لمن تتحدثون: ربة أسرة أو سائح أو مطعم. يتغير الأسلوب وتصبح النتيجة أدق.',
        'The more details you give, the better the text.\n\nInstead of “honey”, write: “thyme honey, harvested in June near Azilal, 500 g jar, 180 MAD, ideal as a gift”.\n\nSay who you are speaking to: a parent, a tourist, a restaurant. The tone changes and the result fits better.') },
      { title: l('Relire et personnaliser', 'المراجعة وإضافة لمستكم', 'Review and personalise'), minutes: 4, body: l(
        'Avant de publier, lisez le texte à voix haute. Est-ce que vous parleriez comme cela à un client ? Changez les mots qui ne vous ressemblent pas.\n\nVérifiez les chiffres, les noms et les promesses. Retirez toute phrase que vous ne pouvez pas prouver.\n\nN’écrivez jamais dans un outil d’IA le nom, le téléphone ou l’adresse de vos clients.',
        'قبل النشر، اقرؤوا النص بصوت مرتفع. هل تتحدثون هكذا مع زبون؟ غيّروا الكلمات التي لا تشبهكم.\n\nتحققوا من الأرقام والأسماء والوعود، واحذفوا كل جملة لا تستطيعون إثباتها.\n\nلا تكتبوا أبداً في أداة ذكاء اصطناعي أسماء زبنائكم أو هواتفهم أو عناوينهم.',
        'Before publishing, read the text aloud. Would you speak like this to a customer? Change the words that do not sound like you.\n\nCheck numbers, names and promises. Remove any sentence you cannot prove.\n\nNever type your customers’ names, phone numbers or addresses into an AI tool.') },
    ],
    resource: { title: l('Les informations à préparer avant de générer', 'معلومات يجب تحضيرها قبل التوليد', 'Information to prepare before generating'), items: {
      fr: ['Nom exact du produit', 'Matière ou ingrédients', 'Lieu et méthode de fabrication', 'Taille ou poids', 'Prix en dirhams', 'Client visé', 'Moyen de commander'],
      ar: ['الاسم الدقيق للمنتج', 'المادة أو المكونات', 'مكان وطريقة الصنع', 'الحجم أو الوزن', 'الثمن بالدرهم', 'الزبون المستهدف', 'طريقة الطلب'],
      en: ['Exact product name', 'Material or ingredients', 'Place and method of making', 'Size or weight', 'Price in dirhams', 'Target customer', 'How to order'] } },
  },
  {
    id: 'photo-produit', icon: 'camera',
    title: l('Photographier ses produits', 'تصوير المنتجات', 'Digital product photography'),
    description: l('Faire de belles photos avec un simple téléphone et la lumière du jour.', 'التقاط صور جميلة بهاتف بسيط وضوء النهار.', 'Take beautiful photos with a simple phone and daylight.'),
    objectives: {
      fr: ['Utiliser la lumière naturelle', 'Composer une image simple', 'Faire cinq photos utiles par produit'],
      ar: ['استعمال الضوء الطبيعي', 'تركيب صورة بسيطة', 'التقاط خمس صور مفيدة لكل منتج'],
      en: ['Use natural light', 'Compose a simple image', 'Take five useful photos per product'],
    },
    lessons: [
      { title: l('La lumière d’abord', 'الضوء أولاً', 'Light first'), minutes: 4, body: l(
        'Placez une table près d’une fenêtre, le matin ou en fin d’après-midi. Éteignez les lampes : elles donnent une couleur jaune.\n\nSi un côté du produit est trop sombre, placez une feuille blanche en face de la fenêtre. Elle renvoie la lumière.\n\nÉvitez le flash et le soleil direct. Nettoyez l’objectif du téléphone avec un tissu doux avant chaque séance.',
        'ضعوا طاولة قرب نافذة، صباحاً أو في آخر الظهيرة. أطفئوا المصابيح لأنها تعطي لوناً أصفر.\n\nإذا كان جانب من المنتج مظلماً، ضعوا ورقة بيضاء مقابل النافذة لتعكس الضوء.\n\nتجنبوا الفلاش والشمس المباشرة، ونظفوا عدسة الهاتف بقطعة قماش ناعمة قبل كل حصة.',
        'Place a table near a window, in the morning or late afternoon. Turn off the lamps: they give a yellow colour.\n\nIf one side of the product is too dark, place a white sheet opposite the window. It reflects the light.\n\nAvoid flash and direct sun. Clean the phone lens with a soft cloth before each session.') },
      { title: l('Un fond simple', 'خلفية بسيطة', 'A simple background'), minutes: 4, body: l(
        'Le produit est la vedette. Utilisez un drap blanc ou beige, une planche en bois ou un mur uni.\n\nAjoutez un seul élément qui raconte l’histoire : quelques noix d’argan à côté de l’huile, de la laine à côté du tapis.\n\nTouchez l’écran sur le produit pour faire la mise au point. Tenez le téléphone à deux mains, à la hauteur du produit.',
        'المنتج هو البطل. استعملوا ثوباً أبيض أو بيج، أو لوحة خشبية، أو جداراً بلون واحد.\n\nأضيفوا عنصراً واحداً يحكي القصة: حبات أركان بجانب الزيت، أو صوف بجانب الزربية.\n\nالمسوا الشاشة فوق المنتج لضبط الوضوح، وأمسكوا الهاتف بكلتا اليدين في مستوى المنتج.',
        'The product is the star. Use a white or beige sheet, a wooden board or a plain wall.\n\nAdd a single element that tells the story: a few argan nuts beside the oil, some wool beside the rug.\n\nTap the screen on the product to focus. Hold the phone with both hands, at the height of the product.') },
      { title: l('Les cinq photos à faire', 'الصور الخمس الضرورية', 'The five photos to take'), minutes: 5, body: l(
        'Pour chaque produit, prenez :\n\n1. Le produit entier, de face.\n2. Un détail : la texture, la couleur, la finition.\n3. La taille : le produit dans une main ou à côté d’un objet connu.\n4. L’utilisation : le tapis dans une pièce, l’huile sur la table.\n5. La fabrication : les mains qui travaillent.\n\nDemandez toujours l’accord des personnes avant de publier leur photo.',
        'لكل منتج التقطوا:\n\n1. المنتج كاملاً من الأمام.\n2. تفصيلاً: الملمس أو اللون أو اللمسات الأخيرة.\n3. الحجم: المنتج في اليد أو بجانب شيء معروف.\n4. الاستعمال: الزربية في غرفة، والزيت على المائدة.\n5. الصنع: الأيدي أثناء العمل.\n\nاطلبوا دائماً موافقة الأشخاص قبل نشر صورهم.',
        'For each product, take:\n\n1. The whole product, from the front.\n2. A detail: texture, colour, finish.\n3. The size: the product in a hand or next to a familiar object.\n4. The use: the rug in a room, the oil on the table.\n5. The making: hands at work.\n\nAlways ask people for permission before publishing their photo.') },
    ],
    resource: { title: l('Préparer une séance photo', 'تحضير حصة تصوير', 'Prepare a photo session'), items: {
      fr: ['Table près d’une fenêtre', 'Fond uni et propre', 'Feuille blanche pour renvoyer la lumière', 'Objectif du téléphone nettoyé', 'Produits propres, étiquettes droites', 'Cinq photos par produit', 'Meilleures photos rangées dans un dossier'],
      ar: ['طاولة قرب نافذة', 'خلفية نظيفة بلون واحد', 'ورقة بيضاء لعكس الضوء', 'عدسة الهاتف نظيفة', 'منتجات نظيفة وملصقات مستقيمة', 'خمس صور لكل منتج', 'أفضل الصور محفوظة في ملف'],
      en: ['Table near a window', 'Plain, clean background', 'White sheet to reflect light', 'Phone lens cleaned', 'Clean products, straight labels', 'Five photos per product', 'Best photos saved in a folder'] } },
  },
  {
    id: 'publicite-meta', icon: 'megaphone',
    title: l('Publicité Facebook et Instagram', 'الإعلان على فيسبوك وإنستغرام', 'Facebook and Instagram advertising'),
    description: l('Faire une première publicité utile, avec un petit budget et sans mauvaise surprise.', 'القيام بأول إعلان مفيد بميزانية صغيرة ودون مفاجآت.', 'Run a useful first ad with a small budget and no bad surprises.'),
    objectives: {
      fr: ['Choisir le bon objectif', 'Fixer un budget sûr', 'Lire les résultats'],
      ar: ['اختيار الهدف المناسب', 'تحديد ميزانية آمنة', 'قراءة النتائج'],
      en: ['Choose the right goal', 'Set a safe budget', 'Read the results'],
    },
    lessons: [
      { title: l('Quand faire de la publicité', 'متى تقومون بالإعلان', 'When to advertise'), minutes: 4, body: l(
        'La publicité accélère ce qui marche déjà. Avant de payer, vérifiez trois choses : votre page est complète, vos photos sont bonnes, et quelqu’un répond aux messages le jour même.\n\nChoisissez un seul produit, avec un prix clair et du stock.\n\nLe bon moment : avant une fête, pendant une saison touristique ou au lancement d’un produit.',
        'الإعلان يسرّع ما ينجح أصلاً. قبل الدفع تأكدوا من ثلاثة أشياء: صفحتكم مكتملة، صوركم جيدة، وهناك من يجيب عن الرسائل في اليوم نفسه.\n\nاختاروا منتجاً واحداً بثمن واضح وكمية متوفرة.\n\nالوقت المناسب: قبل عيد، أو خلال الموسم السياحي، أو عند إطلاق منتج.',
        'Advertising speeds up what already works. Before paying, check three things: your page is complete, your photos are good, and someone replies to messages the same day.\n\nChoose a single product with a clear price and stock available.\n\nThe right moment: before a holiday, during a tourist season or when launching a product.') },
      { title: l('Un petit budget bien utilisé', 'ميزانية صغيرة مستعملة جيداً', 'A small budget well used'), minutes: 5, body: l(
        'Pour un premier essai, décidez du montant total que vous acceptez de dépenser, puis divisez-le par sept jours. C’est votre budget par jour.\n\nLaissez la publicité tourner plusieurs jours sans la modifier : l’outil a besoin de temps pour trouver les bonnes personnes.\n\nFixez une date de fin. Sans date de fin, la dépense continue.',
        'لأول تجربة، حددوا المبلغ الإجمالي الذي تقبلون إنفاقه ثم اقسموه على سبعة أيام. تلك هي ميزانيتكم اليومية.\n\nاتركوا الإعلان يعمل عدة أيام دون تعديل، فالأداة تحتاج إلى وقت لإيجاد الأشخاص المناسبين.\n\nحددوا تاريخ نهاية، فمن دونه تستمر المصاريف.',
        'For a first try, decide on the total amount you accept to spend, then divide it by seven days. That is your daily budget.\n\nLet the ad run several days without changing it: the tool needs time to find the right people.\n\nSet an end date. Without one, the spending continues.') },
      { title: l('Savoir si cela a marché', 'كيف تعرفون أن الإعلان نجح', 'Knowing if it worked'), minutes: 5, body: l(
        'Regardez trois chiffres : combien de personnes ont vu la publicité, combien ont écrit, combien ont acheté.\n\nExemple : 200 MAD dépensés, 20 messages, 4 ventes. Chaque vente a coûté 50 MAD. Si votre bénéfice par vente est plus grand, continuez. Sinon, changez la photo ou le public, une chose à la fois.\n\nNotez ces chiffres dans un tableau après chaque campagne.',
        'انظروا إلى ثلاثة أرقام: كم شخصاً شاهد الإعلان، وكم شخصاً راسلكم، وكم شخصاً اشترى.\n\nمثال: أنفقتم 200 درهم، 20 رسالة، 4 مبيعات. كلفت كل عملية بيع 50 درهماً. إذا كان ربحكم أكبر فاستمروا، وإلا فغيّروا الصورة أو الجمهور، شيئاً واحداً في كل مرة.\n\nسجلوا هذه الأرقام في جدول بعد كل حملة.',
        'Look at three numbers: how many people saw the ad, how many wrote, how many bought.\n\nExample: 200 MAD spent, 20 messages, 4 sales. Each sale cost 50 MAD. If your profit per sale is higher, continue. If not, change the photo or the audience, one thing at a time.\n\nWrite these numbers in a table after each campaign.') },
    ],
    resource: { title: l('Avant de lancer une publicité', 'قبل إطلاق الإعلان', 'Before launching an ad'), items: {
      fr: ['Un seul produit, en stock', 'Un objectif clair', 'Une bonne photo', 'Un texte court avec le prix', 'Une zone géographique choisie', 'Un budget total que nous acceptons de dépenser', 'Une date de fin', 'Une personne pour répondre aux messages'],
      ar: ['منتج واحد متوفر', 'هدف واضح', 'صورة جيدة', 'نص قصير مع الثمن', 'منطقة جغرافية محددة', 'ميزانية إجمالية نقبل إنفاقها', 'تاريخ نهاية', 'شخص يجيب عن الرسائل'],
      en: ['A single product, in stock', 'A clear goal', 'A good photo', 'A short text with the price', 'A chosen area', 'A total budget we accept to spend', 'An end date', 'Someone to reply to messages'] } },
  },
  {
    id: 'e-commerce', icon: 'store',
    title: l('Introduction à la vente en ligne', 'مدخل إلى البيع عبر الإنترنت', 'Introduction to e-commerce'),
    description: l('Préparer ses prix, ses emballages et ses livraisons avant d’ouvrir une boutique.', 'تحضير الأثمنة والتغليف والتوصيل قبل فتح متجر.', 'Prepare your prices, packaging and deliveries before opening a store.'),
    objectives: {
      fr: ['Calculer un prix de vente en ligne', 'Organiser la livraison', 'Rassurer le client'],
      ar: ['حساب ثمن البيع عبر الإنترنت', 'تنظيم التوصيل', 'طمأنة الزبون'],
      en: ['Calculate an online selling price', 'Organise delivery', 'Reassure the customer'],
    },
    lessons: [
      { title: l('Le bon prix', 'الثمن المناسب', 'The right price'), minutes: 5, body: l(
        'En ligne, de nouveaux frais apparaissent : emballage, livraison, commission de paiement, colis retournés.\n\nFaites la liste : matière, temps de travail, emballage, livraison, retours. Ajoutez votre bénéfice. Vous obtenez le prix minimum.\n\nVous pouvez inclure la livraison dans le prix ou l’afficher à part. Dans les deux cas, dites-le avant la commande.',
        'تظهر مصاريف جديدة عند البيع عبر الإنترنت: التغليف والتوصيل وعمولة الأداء والطرود المُرجعة.\n\nاكتبوا اللائحة: المادة ووقت العمل والتغليف والتوصيل والمرتجعات. أضيفوا ربحكم فتحصلون على الثمن الأدنى.\n\nيمكنكم إدماج التوصيل في الثمن أو عرضه منفصلاً، لكن أخبروا الزبون بذلك قبل الطلب.',
        'Online, new costs appear: packaging, delivery, payment fees, returned parcels.\n\nMake the list: materials, working time, packaging, delivery, returns. Add your profit. You get the minimum price.\n\nYou can include delivery in the price or show it separately. Either way, say so before the order.') },
      { title: l('Emballer et livrer', 'التغليف والتوصيل', 'Pack and deliver'), minutes: 5, body: l(
        'Testez votre emballage : envoyez un colis à un proche dans une autre ville et demandez-lui une photo à l’arrivée.\n\nComparez au moins deux transporteurs : prix, délai, zones rurales desservies, paiement à la livraison.\n\nAppelez ou écrivez au client avant l’envoi pour confirmer l’adresse. Cela réduit beaucoup les retours.',
        'اختبروا التغليف: أرسلوا طرداً إلى قريب في مدينة أخرى واطلبوا منه صورة عند الوصول.\n\nقارنوا بين شركتي توصيل على الأقل: الثمن والمدة والمناطق القروية والأداء عند الاستلام.\n\nاتصلوا بالزبون أو راسلوه قبل الإرسال لتأكيد العنوان، فهذا يقلل المرتجعات كثيراً.',
        'Test your packaging: send a parcel to a relative in another city and ask for a photo on arrival.\n\nCompare at least two carriers: price, delivery time, rural areas covered, cash on delivery.\n\nCall or write to the customer before shipping to confirm the address. This greatly reduces returns.') },
      { title: l('Donner confiance', 'بناء الثقة', 'Build trust'), minutes: 4, body: l(
        'Un client qui ne vous connaît pas a des questions. Répondez-y à l’avance.\n\nQui êtes-vous ? Où êtes-vous ? Combien de temps prend la livraison ? Que faire si le produit arrive abîmé ?\n\nAffichez une photo de votre équipe, un numéro de téléphone, vos délais et une règle simple pour les retours. Demandez aux clients satisfaits la permission de publier leur avis.',
        'للزبون الذي لا يعرفكم أسئلة، فأجيبوا عنها مسبقاً.\n\nمن أنتم؟ أين أنتم؟ كم يستغرق التوصيل؟ ماذا لو وصل المنتج متضرراً؟\n\nاعرضوا صورة لفريقكم ورقم هاتف ومدة التوصيل وقاعدة بسيطة للإرجاع. واطلبوا من الزبناء الراضين الإذن بنشر آرائهم.',
        'A customer who does not know you has questions. Answer them in advance.\n\nWho are you? Where are you? How long does delivery take? What if the product arrives damaged?\n\nShow a photo of your team, a phone number, your delivery times and a simple rule for returns. Ask happy customers for permission to publish their review.') },
    ],
    resource: { title: l('Suis-je prêt à vendre en ligne ?', 'هل أنا مستعد للبيع عبر الإنترنت؟', 'Am I ready to sell online?'), items: {
      fr: ['Prix calculé avec emballage et livraison', 'Cinq produits en stock', 'Une bonne photo par produit', 'Emballage testé', 'Transporteur choisi', 'Mode de paiement décidé', 'Règle de retour écrite', 'Personne responsable des commandes'],
      ar: ['الثمن محسوب مع التغليف والتوصيل', 'خمسة منتجات متوفرة', 'صورة جيدة لكل منتج', 'التغليف مجرّب', 'شركة التوصيل محددة', 'طريقة الأداء محددة', 'قاعدة الإرجاع مكتوبة', 'شخص مسؤول عن الطلبات'],
      en: ['Price calculated with packaging and delivery', 'Five products in stock', 'One good photo per product', 'Packaging tested', 'Carrier chosen', 'Payment method decided', 'Return rule written', 'Person in charge of orders'] } },
  },
  {
    id: 'whatsapp-business', icon: 'phone',
    title: l('Gérer ses clients avec WhatsApp Business', 'تدبير الزبناء عبر واتساب للأعمال', 'Customer management with WhatsApp Business'),
    description: l('Transformer une conversation en vente, et une vente en client fidèle.', 'تحويل المحادثة إلى بيع، والبيع إلى زبون وفيّ.', 'Turn a conversation into a sale, and a sale into a loyal customer.'),
    objectives: {
      fr: ['Créer son profil et son catalogue', 'Classer ses clients', 'Répondre vite et bien'],
      ar: ['إنشاء الحساب والكتالوغ', 'تصنيف الزبناء', 'الرد بسرعة وبشكل جيد'],
      en: ['Create your profile and catalog', 'Sort your customers', 'Reply quickly and well'],
    },
    lessons: [
      { title: l('Installer et compléter le profil', 'التثبيت وإتمام الحساب', 'Install and complete the profile'), minutes: 5, body: l(
        'WhatsApp Business est une application gratuite, différente de WhatsApp. Utilisez si possible un numéro réservé à l’activité.\n\nAjoutez votre logo, votre adresse, vos horaires et une courte description. Créez ensuite votre catalogue : une photo, un nom, un prix et une phrase par produit.\n\nVous pourrez envoyer ce catalogue en un geste à chaque client qui demande « qu’est-ce que vous avez ? ».',
        'واتساب للأعمال تطبيق مجاني مختلف عن واتساب العادي. استعملوا إن أمكن رقماً خاصاً بالنشاط.\n\nأضيفوا الشعار والعنوان وأوقات العمل ووصفاً قصيراً. ثم أنشئوا الكتالوغ: صورة واسم وثمن وجملة لكل منتج.\n\nيمكنكم إرسال هذا الكتالوغ بلمسة واحدة لكل زبون يسأل: «ماذا لديكم؟».',
        'WhatsApp Business is a free app, different from WhatsApp. If possible, use a number reserved for the business.\n\nAdd your logo, address, opening hours and a short description. Then create your catalog: a photo, a name, a price and one sentence per product.\n\nYou can send this catalog in one tap to every customer who asks “what do you have?”.') },
      { title: l('Des étiquettes pour ne rien oublier', 'ملصقات حتى لا تنسوا شيئاً', 'Labels so nothing is forgotten'), minutes: 4, body: l(
        'Les étiquettes colorées classent vos conversations. Commencez avec quatre : Nouveau client, Commande à préparer, À livrer, Payé.\n\nChangez l’étiquette à chaque étape. Le matin, ouvrez « Commande à préparer » : vous savez tout de suite quoi faire.\n\nAjoutez aussi une étiquette « Client fidèle » pour les prévenir en premier quand un produit arrive.',
        'الملصقات الملونة ترتب محادثاتكم. ابدؤوا بأربعة: زبون جديد، طلب للتحضير، للتوصيل، مؤدّى.\n\nغيّروا الملصق عند كل مرحلة. وفي الصباح افتحوا «طلب للتحضير» فتعرفون فوراً ما يجب فعله.\n\nأضيفوا أيضاً ملصق «زبون وفيّ» لإخبارهم أولاً عند توفر منتج جديد.',
        'Coloured labels sort your conversations. Start with four: New customer, Order to prepare, To deliver, Paid.\n\nChange the label at each step. In the morning, open “Order to prepare” and you know at once what to do.\n\nAlso add a “Loyal customer” label, to tell them first when a product arrives.') },
      { title: l('Réponses rapides et respect du client', 'الردود السريعة واحترام الزبون', 'Quick replies and customer respect'), minutes: 5, body: l(
        'Préparez des réponses rapides pour les questions fréquentes : prix, livraison, adresse. Personnalisez toujours avec le prénom.\n\nActivez un message d’absence le soir pour dire quand vous répondrez.\n\nN’envoyez de promotions qu’aux personnes qui ont accepté d’en recevoir, une ou deux fois par mois au maximum. Trop de messages, et le client vous bloque.',
        'حضّروا ردوداً سريعة للأسئلة المتكررة: الثمن والتوصيل والعنوان، وأضيفوا دائماً اسم الزبون.\n\nفعّلوا رسالة الغياب مساءً لتخبروا متى ستردون.\n\nلا ترسلوا العروض إلا لمن وافق على التوصل بها، مرة أو مرتين في الشهر على الأكثر. كثرة الرسائل تدفع الزبون إلى حظركم.',
        'Prepare quick replies for common questions: price, delivery, address. Always personalise with the first name.\n\nTurn on an away message in the evening to say when you will reply.\n\nOnly send promotions to people who agreed to receive them, once or twice a month at most. Too many messages and the customer blocks you.') },
    ],
    resource: { title: l('Mon WhatsApp Business est prêt', 'حسابي على واتساب للأعمال جاهز', 'My WhatsApp Business is ready'), items: {
      fr: ['Logo et description ajoutés', 'Adresse et horaires remplis', 'Catalogue avec prix', 'Quatre étiquettes créées', 'Trois réponses rapides écrites', 'Message d’absence activé', 'Lien WhatsApp ajouté sur la page Facebook'],
      ar: ['إضافة الشعار والوصف', 'ملء العنوان وأوقات العمل', 'كتالوغ مع الأثمنة', 'إنشاء أربعة ملصقات', 'كتابة ثلاثة ردود سريعة', 'تفعيل رسالة الغياب', 'إضافة رابط واتساب إلى صفحة فيسبوك'],
      en: ['Logo and description added', 'Address and hours filled in', 'Catalog with prices', 'Four labels created', 'Three quick replies written', 'Away message turned on', 'WhatsApp link added to the Facebook page'] } },
  },
];
