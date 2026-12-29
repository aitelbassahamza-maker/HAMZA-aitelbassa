import type { AiOutput, AiProvider, AiRequest, Audience, ContentLanguage, Tone } from './types';

/**
 * Demo provider: fills prepared templates. It never pretends to be AI, every result is stored with
 * source = 'demo' and shown with a "demo content" label.
 */
type Pack = {
  audience: Record<Audience, string>;
  hooks: Record<Tone, string[]>;
  story: string[];
  details: (d: string) => string;
  cta: string[];
  tags: string[];
  byType: Record<string, (x: Ctx) => Partial<AiOutput>>;
};
type Ctx = { p: string; b: string; c: string; a: string; hook: string; story: string; d: string; cta: string };

const join = (...parts: string[]) => parts.filter(Boolean).join('\n\n');

const fr: Pack = {
  audience: { families: 'toute la famille', women: 'les femmes qui aiment le naturel', youth: 'les jeunes curieux', tourists: 'les voyageurs', professionals: 'les professionnels', diaspora: 'les Marocains du monde' },
  hooks: {
    warm: ['{p}, fait avec le cœur', 'Derrière {p}, il y a des mains', 'Un peu de chez nous : {p}'],
    professional: ['{p} : la qualité, étape par étape', 'Découvrez {p} de {b}', '{p}, un savoir-faire maîtrisé'],
    festive: ['Offrez {p} pour les fêtes', 'Un cadeau qui a du sens : {p}', '{p}, pour partager les beaux moments'],
    promo: ['C’est le moment d’essayer {p}', 'Cette semaine, {p} est à l’honneur', '{p} : les premières pièces sont prêtes'],
  },
  story: ['Chez {b}, nous prenons le temps de bien faire. Chaque pièce passe entre nos mains avant d’arriver chez vous.', 'Notre équipe travaille ensemble, avec des gestes appris et transmis. C’est ce qui rend chaque produit unique.', 'Nous préparons {p} en petites quantités, avec attention, pour {a}.'],
  details: (d) => `À savoir : ${d}`,
  cta: ['Écrivez-nous sur WhatsApp pour commander.', 'Envoyez-nous un message, nous vous répondons aujourd’hui.', 'Réservez le vôtre en commentaire.'],
  tags: ['#FaitAuMaroc', '#Artisanat', '#Coopérative', '#ProduitLocal'],
  byType: {
    facebook_post: (x) => ({ body: join(x.story, x.d, `Idéal pour ${x.a}.`), ideas: ['Ajoutez une photo de l’équipe au travail.', 'Épinglez la publication en haut de votre page pendant une semaine.'] }),
    instagram_post: (x) => ({ body: join(x.story, x.d, 'Enregistrez cette publication pour la retrouver.'), ideas: ['Publiez trois photos : le produit, un détail, les mains au travail.'] }),
    instagram_caption: (x) => ({ body: `${x.p}. Du temps, du soin, et rien de plus.` }),
    tiktok_script: (x) => ({ body: `1. (0-3 s) Gros plan sur les mains. Voix : « Vous savez comment on fait ${x.p} ? »\n2. (3-10 s) Les étapes de fabrication, sans parler.\n3. (10-18 s) Le produit fini tourne dans la lumière. Voix : « Ici, chez ${x.b}, tout est fait avec patience. »\n4. (18-25 s) Une personne utilise le produit et sourit. Texte à l’écran : [votre prix] MAD.`, ideas: ['Filmez à la verticale, près d’une fenêtre.', 'Utilisez le son de l’atelier au début.'] }),
    promo_ad: (x) => ({ body: join(`${x.p}, préparé par ${x.b}.`, x.d, 'Offre : [votre offre], jusqu’au [date].'), ideas: ['Testez deux photos différentes avec le même texte.', 'Montrez le prix dans l’image.'] }),
    product_description: (x) => ({ body: join(`${x.p} est préparé par ${x.b}${x.c}.`, x.d, 'Matière ou ingrédients : [à compléter]. Dimensions ou poids : [à compléter]. Conseil d’utilisation : [à compléter].') }),
    whatsapp_message: (x) => ({ body: `Bonjour [prénom],\nNous avons préparé ${x.p}. ${x.d}\nPrix : [votre prix] MAD.\nVoulez-vous que nous vous en gardions ?\n${x.b}` }),
    campaign_ideas: (x) => ({ body: `« Les mains de ${x.b} » : pendant deux semaines, chaque publication présente une personne et un geste qui donnent naissance à ${x.p}.`, ideas: ['Semaine 1 : trois portraits de membres de l’équipe.', 'Semaine 2 : trois étapes de fabrication en vidéo courte.', 'Un jeu : deviner à quoi sert un outil de l’atelier.', 'Une journée portes ouvertes annoncée sur Facebook et WhatsApp.', 'Un message aux anciens clients avec une photo en avant-première.'] }),
    description: (x) => ({ body: join(`${x.p} est préparé par ${x.b}${x.c}, en petites quantités.`, x.story, x.d, `Il convient à ${x.a}. Matière ou ingrédients : [à compléter]. Format : [à compléter].`) }),
    benefits: (x) => ({ body: `Ce que ${x.p} apporte à vos clients :`, ideas: ['Un produit dont on connaît l’origine et les personnes qui le font.', 'Une fabrication en petite quantité, contrôlée pièce par pièce.', 'Un achat qui soutient directement une équipe locale.', 'Un cadeau personnel, avec une histoire à raconter.'] }),
    title: (x) => ({ headline: `${x.p} fait main par ${x.b}`, body: 'Un bon titre dit ce que c’est, comment c’est fait et par qui.', ideas: [`${x.p} artisanal, fabrication marocaine`, `${x.p} en petite série, ${x.b}`, `${x.p} traditionnel, prêt à offrir`, `${x.p} : [matière], [taille]`] }),
    arguments: (x) => ({ body: `Quand un client hésite devant ${x.p}, appuyez-vous sur ces phrases.`, ideas: ['« C’est plus cher qu’en magasin » : oui, car c’est fait à la main et en petite quantité.', '« Est-ce de la bonne qualité ? » : je vous montre les étapes en photo.', '« Je vais réfléchir » : je peux vous le garder jusqu’à demain.', '« Vous livrez ? » : oui, vers [vos zones], en [votre délai].'] }),
    catalog: (x) => ({ headline: x.p, body: `${x.p}, préparé par ${x.b}${x.c}. ${x.d} Format : [à compléter]. Prix : [votre prix] MAD.` }),
    photography: (x) => ({ headline: `Photographier ${x.p}`, body: 'Dix minutes près d’une fenêtre suffisent.', ideas: ['Placez le produit à un mètre d’une fenêtre, lumière sur le côté.', 'Choisissez un fond beige ou en bois clair.', 'Ajoutez un seul objet qui rappelle la matière première.', 'Prenez une photo de face, une de dessus et un détail de très près.', 'Faites une photo avec une main pour montrer la taille.'] }),
  },
};

const en: Pack = {
  audience: { families: 'the whole family', women: 'women who love natural products', youth: 'curious young people', tourists: 'travellers', professionals: 'professionals', diaspora: 'Moroccans around the world' },
  hooks: {
    warm: ['{p}, made with heart', 'Behind {p}, there are hands', 'A little piece of home: {p}'],
    professional: ['{p}: quality at every step', 'Discover {p} by {b}', '{p}, a mastered craft'],
    festive: ['Give {p} this season', 'A gift with meaning: {p}', '{p}, for moments worth sharing'],
    promo: ['Now is the time to try {p}', 'This week, {p} takes centre stage', '{p}: the first pieces are ready'],
  },
  story: ['At {b}, we take the time to do things well. Every piece passes through our hands before it reaches you.', 'Our team works together with skills learned and handed down. That is what makes every product unique.', 'We prepare {p} in small quantities, with care, for {a}.'],
  details: (d) => `Good to know: ${d}`,
  cta: ['Write to us on WhatsApp to order.', 'Send us a message, we reply today.', 'Reserve yours in the comments.'],
  tags: ['#MadeInMorocco', '#Handmade', '#Cooperative', '#LocalProduct'],
  byType: {
    facebook_post: (x) => ({ body: join(x.story, x.d, `Ideal for ${x.a}.`), ideas: ['Add a photo of the team at work.', 'Pin the post to the top of your page for a week.'] }),
    instagram_post: (x) => ({ body: join(x.story, x.d, 'Save this post to find it later.'), ideas: ['Publish three photos: the product, a detail, hands at work.'] }),
    instagram_caption: (x) => ({ body: `${x.p}. Time, care, and nothing else.` }),
    tiktok_script: (x) => ({ body: `1. (0-3 s) Close-up on the hands. Voice: “Do you know how ${x.p} is made?”\n2. (3-10 s) The steps of the making, no talking.\n3. (10-18 s) The finished product turns in the light. Voice: “Here at ${x.b}, everything is made with patience.”\n4. (18-25 s) Someone uses the product and smiles. On-screen text: [your price] MAD.`, ideas: ['Film vertically, near a window.', 'Use the sound of the workshop at the start.'] }),
    promo_ad: (x) => ({ body: join(`${x.p}, prepared by ${x.b}.`, x.d, 'Offer: [your offer], until [date].'), ideas: ['Test two different photos with the same text.', 'Show the price in the image.'] }),
    product_description: (x) => ({ body: join(`${x.p} is prepared by ${x.b}${x.c}.`, x.d, 'Material or ingredients: [to complete]. Size or weight: [to complete]. How to use: [to complete].') }),
    whatsapp_message: (x) => ({ body: `Hello [first name],\nWe have prepared ${x.p}. ${x.d}\nPrice: [your price] MAD.\nWould you like us to keep one for you?\n${x.b}` }),
    campaign_ideas: (x) => ({ body: `“The hands of ${x.b}”: for two weeks, every post presents one person and one gesture behind ${x.p}.`, ideas: ['Week 1: three portraits of team members.', 'Week 2: three steps of the making in short videos.', 'A game: guess what a workshop tool is for.', 'An open day announced on Facebook and WhatsApp.', 'A message to past customers with a preview photo.'] }),
    description: (x) => ({ body: join(`${x.p} is prepared by ${x.b}${x.c}, in small quantities.`, x.story, x.d, `It suits ${x.a}. Material or ingredients: [to complete]. Format: [to complete].`) }),
    benefits: (x) => ({ body: `What ${x.p} brings to your customers:`, ideas: ['A product whose origin and makers are known.', 'Made in small quantities and checked piece by piece.', 'A purchase that directly supports a local team.', 'A personal gift with a story to tell.'] }),
    title: (x) => ({ headline: `Handmade ${x.p} by ${x.b}`, body: 'A good title says what it is, how it is made and by whom.', ideas: [`Artisan ${x.p}, made in Morocco`, `Small-batch ${x.p}, ${x.b}`, `Traditional ${x.p}, ready to give`, `${x.p}: [material], [size]`] }),
    arguments: (x) => ({ body: `When a customer hesitates over ${x.p}, use these sentences.`, ideas: ['“It costs more than in a shop”: yes, because it is made by hand in small quantities.', '“Is the quality good?”: let me show you the steps in photos.', '“I’ll think about it”: I can keep it for you until tomorrow.', '“Do you deliver?”: yes, to [your areas], in [your delivery time].'] }),
    catalog: (x) => ({ headline: x.p, body: `${x.p}, prepared by ${x.b}${x.c}. ${x.d} Format: [to complete]. Price: [your price] MAD.` }),
    photography: (x) => ({ headline: `Photographing ${x.p}`, body: 'Ten minutes near a window is enough.', ideas: ['Place the product one metre from a window, light from the side.', 'Choose a beige or light wood background.', 'Add a single object that recalls the raw material.', 'Take one photo from the front, one from above and one close detail.', 'Take one photo with a hand to show the size.'] }),
  },
};

const ar: Pack = {
  audience: { families: 'كل أفراد الأسرة', women: 'النساء المحبات للمنتجات الطبيعية', youth: 'الشباب', tourists: 'المسافرين', professionals: 'المهنيين', diaspora: 'مغاربة العالم' },
  hooks: {
    warm: ['{p}، صُنع بكل حب', 'وراء {p} أيادٍ ماهرة', 'قطعة من بلادنا: {p}'],
    professional: ['{p}: الجودة في كل مرحلة', 'اكتشفوا {p} من {b}', '{p}، حرفة متقنة'],
    festive: ['أهدوا {p} في هذه المناسبة', 'هدية لها معنى: {p}', '{p}، للحظات تستحق المشاركة'],
    promo: ['حان الوقت لتجربة {p}', 'هذا الأسبوع موعدكم مع {p}', '{p}: القطع الأولى جاهزة'],
  },
  story: ['في {b} نأخذ وقتنا لنتقن عملنا. كل قطعة تمر بين أيدينا قبل أن تصل إليكم.', 'يعمل فريقنا معاً بمهارات متوارثة، وهذا ما يجعل كل منتج فريداً.', 'نحضّر {p} بكميات صغيرة وبعناية من أجل {a}.'],
  details: (d) => `للعلم: ${d}`,
  cta: ['راسلونا على واتساب للطلب.', 'أرسلوا لنا رسالة ونجيبكم اليوم.', 'احجزوا قطعتكم في التعليقات.'],
  tags: ['#صنع_في_المغرب', '#صناعة_تقليدية', '#تعاونية', '#منتج_محلي'],
  byType: {
    facebook_post: (x) => ({ body: join(x.story, x.d, `مناسب من أجل ${x.a}.`), ideas: ['أضيفوا صورة للفريق أثناء العمل.', 'ثبتوا المنشور أعلى الصفحة لمدة أسبوع.'] }),
    instagram_post: (x) => ({ body: join(x.story, x.d, 'احفظوا المنشور للرجوع إليه.'), ideas: ['انشروا ثلاث صور: المنتج، تفصيل منه، والأيدي أثناء العمل.'] }),
    instagram_caption: (x) => ({ body: `${x.p}. وقت وعناية، ولا شيء غير ذلك.` }),
    tiktok_script: (x) => ({ body: `1. (0-3 ث) لقطة قريبة للأيدي. الصوت: «هل تعرفون كيف يُصنع ${x.p}؟»\n2. (3-10 ث) مراحل الصنع دون كلام.\n3. (10-18 ث) المنتج النهائي في الضوء. الصوت: «هنا في ${x.b} كل شيء يُصنع بصبر.»\n4. (18-25 ث) شخص يستعمل المنتج ويبتسم. نص على الشاشة: [الثمن] درهم.`, ideas: ['صوّروا عمودياً قرب نافذة.', 'استعملوا صوت الورشة في البداية.'] }),
    promo_ad: (x) => ({ body: join(`${x.p} من إعداد ${x.b}.`, x.d, 'العرض: [عرضكم]، إلى غاية [التاريخ].'), ideas: ['جرّبوا صورتين مختلفتين بالنص نفسه.', 'أظهروا الثمن في الصورة.'] }),
    product_description: (x) => ({ body: join(`${x.p} من إعداد ${x.b}${x.c}.`, x.d, 'المادة أو المكونات: [للإكمال]. الحجم أو الوزن: [للإكمال]. طريقة الاستعمال: [للإكمال].') }),
    whatsapp_message: (x) => ({ body: `السلام عليكم [الاسم]،\nحضّرنا ${x.p}. ${x.d}\nالثمن: [الثمن] درهم.\nهل نحتفظ لكم بواحد؟\n${x.b}` }),
    campaign_ideas: (x) => ({ body: `«أيادي ${x.b}»: طيلة أسبوعين يقدّم كل منشور شخصاً وحركة من حركات صنع ${x.p}.`, ideas: ['الأسبوع الأول: ثلاث صور شخصية لأعضاء الفريق.', 'الأسبوع الثاني: ثلاث مراحل من الصنع في فيديوهات قصيرة.', 'لعبة: خمنوا دور إحدى أدوات الورشة.', 'يوم مفتوح يُعلن عنه على فيسبوك وواتساب.', 'رسالة إلى الزبناء السابقين مع صورة حصرية.'] }),
    description: (x) => ({ body: join(`${x.p} من إعداد ${x.b}${x.c} بكميات صغيرة.`, x.story, x.d, `يناسب ${x.a}. المادة أو المكونات: [للإكمال]. الحجم: [للإكمال].`) }),
    benefits: (x) => ({ body: `ما يقدمه ${x.p} لزبنائكم:`, ideas: ['منتج معروف المصدر ومعروف صانعوه.', 'إنتاج بكميات صغيرة ومراقبة كل قطعة.', 'شراء يدعم مباشرة فريقاً محلياً.', 'هدية شخصية لها قصة تُروى.'] }),
    title: (x) => ({ headline: `${x.p} مصنوع يدوياً من ${x.b}`, body: 'العنوان الجيد يقول ما هو المنتج وكيف صُنع ومن صنعه.', ideas: [`${x.p} تقليدي، صنع مغربي`, `${x.p} بكمية محدودة، ${x.b}`, `${x.p} أصيل جاهز للإهداء`, `${x.p}: [المادة]، [الحجم]`] }),
    arguments: (x) => ({ body: `عندما يتردد الزبون أمام ${x.p}، استعينوا بهذه الجمل.`, ideas: ['«أغلى من المتجر»: نعم، لأنه مصنوع يدوياً وبكمية صغيرة.', '«هل جودته جيدة؟»: سأريكم مراحل الصنع بالصور.', '«سأفكر»: يمكنني الاحتفاظ به لكم إلى الغد.', '«هل توصلون؟»: نعم، إلى [مناطقكم] خلال [المدة].'] }),
    catalog: (x) => ({ headline: x.p, body: `${x.p} من إعداد ${x.b}${x.c}. ${x.d} الحجم: [للإكمال]. الثمن: [الثمن] درهم.` }),
    photography: (x) => ({ headline: `تصوير ${x.p}`, body: 'عشر دقائق قرب نافذة تكفي.', ideas: ['ضعوا المنتج على بعد متر من نافذة مع ضوء جانبي.', 'اختاروا خلفية بيج أو من الخشب الفاتح.', 'أضيفوا شيئاً واحداً يذكّر بالمادة الأولية.', 'التقطوا صورة من الأمام وأخرى من الأعلى وتفصيلاً قريباً.', 'التقطوا صورة مع اليد لإظهار الحجم.'] }),
  },
};

const darija: Pack = {
  audience: { families: 'العائلة كاملة', women: 'العيالات اللي كيبغيو الطبيعي', youth: 'الشباب', tourists: 'السياح', professionals: 'المهنيين', diaspora: 'مغاربة العالم' },
  hooks: {
    warm: ['{p}، مصنوع من القلب', 'مورا {p} كاينين يدين كتخدم', 'شوية من ريحة البلاد: {p}'],
    professional: ['{p}: الجودة من الأول حتى للآخر', 'اكتاشفو {p} ديال {b}', '{p}، حرفة وإتقان'],
    festive: ['هديو {p} فهاد المناسبة', 'هدية عندها معنى: {p}', '{p}، باش تكمل الفرحة'],
    promo: ['دابا هو الوقت باش تجربو {p}', 'هاد السيمانة، {p} واجد ليكم', '{p}: القطع اللولين وجدو'],
  },
  story: ['عندنا ف{b} كناخدو وقتنا باش نخدمو مزيان. كل قطعة كتدوز من يدينا قبل ما توصل ليكم.', 'الفريق ديالنا خدام مجموع، بحرفة تعلمناها من والدينا. هادشي علاش كل منتوج فريد.', 'كنوجدو {p} بكمية قليلة وبعناية، ل{a}.'],
  details: (d) => `باش تعرفو: ${d}`,
  cta: ['صيفطو لينا ميساج فواتساب باش تطلبو.', 'كتبو لينا ونجاوبوكم اليوم.', 'حجزو ديالكم فالتعليقات.'],
  tags: ['#صنع_فالمغرب', '#الصناعة_التقليدية', '#تعاونية', '#منتوج_بلادي'],
  byType: {
    facebook_post: (x) => ({ body: join(x.story, x.d, `مناسب ل${x.a}.`), ideas: ['زيدو تصويرة ديال الفريق وهو خدام.', 'خليو المنشور مثبت الفوق ديال الصفحة سيمانة.'] }),
    instagram_post: (x) => ({ body: join(x.story, x.d, 'سجلو المنشور باش ترجعو ليه.'), ideas: ['حطو تلاتة ديال التصاور: المنتوج، تفصيلة، واليدين خدامين.'] }),
    instagram_caption: (x) => ({ body: `${x.p}. الوقت والمعقول، وصافي.` }),
    tiktok_script: (x) => ({ body: `1. (0-3 ث) تصويرة قريبة لليدين. الصوت: «واش عارفين كيفاش كيتصاوب ${x.p}؟»\n2. (3-10 ث) المراحل ديال الخدمة بلا هضرة.\n3. (10-18 ث) المنتوج واجد فالضو. الصوت: «هنا ف${x.b} كلشي كيتصاوب بالصبر.»\n4. (18-25 ث) شي واحد كيستعمل المنتوج وكيضحك. الكتبة: [الثمن] درهم.`, ideas: ['صورو بالطول، حدا الشرجم.', 'خليو صوت الورشة فالبداية.'] }),
    promo_ad: (x) => ({ body: join(`${x.p} من عند ${x.b}.`, x.d, 'العرض: [العرض ديالكم]، حتى ل[التاريخ].'), ideas: ['جربو جوج تصاور مختلفين بنفس الكتبة.', 'بينو الثمن فالتصويرة.'] }),
    product_description: (x) => ({ body: join(`${x.p} كيوجدوه ${x.b}${x.c}.`, x.d, 'باش مصنوع: [كملو هنا]. القياس ولا الوزن: [كملو هنا]. كيفاش كيتستعمل: [كملو هنا].') }),
    whatsapp_message: (x) => ({ body: `السلام عليكم [الاسم]،\nوجدنا ${x.p}. ${x.d}\nالثمن: [الثمن] درهم.\nواش نخليو ليكم واحد؟\n${x.b}` }),
    campaign_ideas: (x) => ({ body: `«اليدين ديال ${x.b}»: جوج سيمانات، كل منشور كيعرف بواحد من الفريق وبحركة من الخدمة ديال ${x.p}.`, ideas: ['السيمانة اللولى: تلاتة ديال الناس من الفريق.', 'السيمانة التانية: تلاتة ديال المراحل ففيديوهات قصار.', 'لعبة: عرفو هاد الأداة علاش كتصلح.', 'نهار مفتوح نعلنو عليه ففيسبوك وواتساب.', 'ميساج للكليان القدام مع تصويرة قبل الناس.'] }),
    description: (x) => ({ body: join(`${x.p} كيوجدوه ${x.b}${x.c}، بكمية قليلة.`, x.story, x.d, `مناسب ل${x.a}. باش مصنوع: [كملو هنا]. القياس: [كملو هنا].`) }),
    benefits: (x) => ({ body: `شنو كيربح الكليان مع ${x.p}:`, ideas: ['منتوج معروف منين جا وشكون صاوبو.', 'كمية قليلة وكل قطعة مراقبة.', 'الشرا كيعاون مباشرة فريق من البلاد.', 'هدية عندها قصة.'] }),
    title: (x) => ({ headline: `${x.p} مصاوب باليد من عند ${x.b}`, body: 'العنوان المزيان كيقول شنو هو، كيفاش تصاوب وشكون صاوبو.', ideas: [`${x.p} تقليدي، صنع مغربي`, `${x.p} كمية محدودة، ${x.b}`, `${x.p} أصيل، واجد للهدية`, `${x.p}: [باش مصنوع]، [القياس]`] }),
    arguments: (x) => ({ body: `إلا تردد الكليان قدام ${x.p}، هاد الجمل غادي يعاونوكم.`, ideas: ['«غالي على الحانوت»: إيه، حيت مصاوب باليد وبكمية قليلة.', '«واش مزيان؟»: نوريك المراحل ديال الخدمة بالتصاور.', '«نفكر ونرد عليك»: نقدر نخليه ليك حتى لغدا.', '«كتوصلو؟»: إيه، ل[المناطق ديالكم] ف[المدة].'] }),
    catalog: (x) => ({ headline: x.p, body: `${x.p} من عند ${x.b}${x.c}. ${x.d} القياس: [كملو هنا]. الثمن: [الثمن] درهم.` }),
    photography: (x) => ({ headline: `كيفاش تصورو ${x.p}`, body: 'عشرة دقايق حدا الشرجم كافية.', ideas: ['حطو المنتوج على متر من الشرجم والضو يجي من الجنب.', 'ختارو خلفية بيج ولا خشب فاتح.', 'زيدو حاجة وحدة كتفكر فباش مصنوع.', 'صورو من القدام، من الفوق، وتفصيلة من قريب.', 'صورو وحدة مع اليد باش يبان القياس.'] }),
  },
};

const packs: Record<ContentLanguage, Pack> = { fr, en, ar, darija };
const place: Record<ContentLanguage, (city: string) => string> = {
  fr: (c) => ` à ${c}`, en: (c) => ` in ${c}`, ar: (c) => ` في ${c}`, darija: (c) => ` ف${c}`,
};

export function demoOutput(r: AiRequest): AiOutput {
  const pack = packs[r.language];
  const at = <T,>(list: T[]) => list[r.variant % list.length];
  const put = (text: string) =>
    text.replaceAll('{p}', r.product).replaceAll('{b}', r.business.name).replaceAll('{a}', pack.audience[r.audience]);
  const ctx: Ctx = {
    p: r.product, b: r.business.name, a: pack.audience[r.audience],
    c: r.business.city ? place[r.language](r.business.city) : '',
    d: r.details ? pack.details(r.details) : '',
    hook: put(at(pack.hooks[r.tone])), story: put(at(pack.story)), cta: at(pack.cta),
  };
  const social = r.tool === 'studio' && !['product_description', 'whatsapp_message', 'campaign_ideas'].includes(r.contentType);
  const base: AiOutput = {
    headline: ctx.hook, body: '', ideas: [],
    cta: r.tool === 'studio' && r.contentType !== 'campaign_ideas' ? ctx.cta : '',
    hashtags: social ? [...pack.tags, `#${r.product.trim().replace(/[^\p{L}\p{N}]+/gu, '_').replace(/^_|_$/g, '')}`].filter((t) => t.length > 1) : [],
  };
  const made = pack.byType[r.contentType]?.(ctx) ?? {};
  const output = { ...base, ...made };
  return { ...output, body: output.body.replace(/ {2,}/g, ' ').trim() };
}

export const demoProvider: AiProvider = {
  source: 'demo',
  model: null,
  generate: async (request) => demoOutput(request),
  // The report already explains the score with fixed rules; the demo does not fake an analysis.
  summarizeAudit: async () => '',
};
