import type { Locale } from '@/lib/i18n/config';

type L = Record<Locale, string>;
type LL = Record<Locale, string[]>;
const l = (fr: string, ar: string, en: string): L => ({ fr, ar, en });

export const guides: { id: string; icon: string; title: L; intro: L; steps: LL; tip: L }[] = [
  {
    id: 'facebook', icon: 'thumbs-up',
    title: l('Faire une publicité sur Facebook', 'إنجاز إعلان على فيسبوك', 'Advertise on Facebook'),
    intro: l('Facebook est utile pour toucher les familles et les acheteurs de votre région.', 'فيسبوك مفيد للوصول إلى الأسر والمشترين في منطقتكم.', 'Facebook is useful for reaching families and buyers in your region.'),
    steps: {
      fr: ['Ouvrez votre page professionnelle, puis le Gestionnaire de publicités de Meta.', 'Touchez « Créer » et choisissez un objectif, par exemple recevoir des messages.', 'Choisissez la ville, l’âge et les centres d’intérêt de vos clients.', 'Fixez un budget par jour et une date de fin.', 'Ajoutez votre photo et votre texte, vérifiez l’aperçu, puis publiez.', 'Meta vérifie la publicité avant de la diffuser.'],
      ar: ['افتحوا صفحتكم المهنية ثم مدير الإعلانات من ميتا.', 'المسوا «إنشاء» واختاروا هدفاً، مثل التوصل بالرسائل.', 'اختاروا المدينة والعمر واهتمامات زبنائكم.', 'حددوا ميزانية يومية وتاريخ نهاية.', 'أضيفوا الصورة والنص، راجعوا المعاينة ثم انشروا.', 'تراجع ميتا الإعلان قبل بثه.'],
      en: ['Open your business page, then Meta Ads Manager.', 'Tap “Create” and choose a goal, for example receiving messages.', 'Choose the city, age and interests of your customers.', 'Set a daily budget and an end date.', 'Add your photo and text, check the preview, then publish.', 'Meta reviews the ad before showing it.'] },
    tip: l('Le bouton « Booster » sous une publication est plus simple, mais offre moins de choix.', 'زر «ترويج» أسفل المنشور أبسط لكنه يمنح خيارات أقل.', 'The “Boost” button under a post is simpler but offers fewer choices.'),
  },
  {
    id: 'instagram', icon: 'camera',
    title: l('Faire une publicité sur Instagram', 'إنجاز إعلان على إنستغرام', 'Advertise on Instagram'),
    intro: l('Instagram convient aux produits beaux à voir : artisanat, cosmétiques, tourisme.', 'إنستغرام مناسب للمنتجات الجميلة: الصناعة التقليدية ومواد التجميل والسياحة.', 'Instagram suits products that look beautiful: crafts, cosmetics, tourism.'),
    steps: {
      fr: ['Passez votre compte Instagram en compte professionnel. C’est gratuit.', 'Reliez-le à votre page Facebook dans les réglages.', 'Choisissez une photo verticale ou une vidéo de moins de 20 secondes.', 'Montrez le produit dès les premières secondes.', 'Écrivez un texte court avec un seul appel à l’action.', 'Lancez la publicité depuis l’application ou le Gestionnaire de publicités.'],
      ar: ['حوّلوا حساب إنستغرام إلى حساب مهني، وهو مجاني.', 'اربطوه بصفحة فيسبوك من الإعدادات.', 'اختاروا صورة عمودية أو فيديو أقل من 20 ثانية.', 'أظهروا المنتج منذ الثواني الأولى.', 'اكتبوا نصاً قصيراً بدعوة واحدة إلى الشراء.', 'أطلقوا الإعلان من التطبيق أو من مدير الإعلانات.'],
      en: ['Switch your Instagram account to a professional account. It is free.', 'Link it to your Facebook page in the settings.', 'Choose a vertical photo or a video under 20 seconds.', 'Show the product in the first seconds.', 'Write a short text with a single call to action.', 'Launch the ad from the app or from Ads Manager.'] },
    tip: l('Une vidéo des mains au travail attire souvent plus qu’une photo de produit seule.', 'فيديو للأيدي أثناء العمل يجذب غالباً أكثر من صورة المنتج وحده.', 'A video of hands at work often attracts more than a product photo alone.'),
  },
  {
    id: 'campagne', icon: 'list-checks',
    title: l('Créer sa campagne étape par étape', 'إنشاء الحملة خطوة بخطوة', 'Create your campaign step by step'),
    intro: l('Une campagne réussie se prépare avant d’ouvrir Facebook.', 'الحملة الناجحة تُحضَّر قبل فتح فيسبوك.', 'A successful campaign is prepared before you open Facebook.'),
    steps: {
      fr: ['Choisissez un seul produit et un seul objectif.', 'Décrivez votre client : où vit-il, que cherche-t-il ?', 'Préparez une photo et un texte avec le prix.', 'Décidez du budget total et de la durée.', 'Enregistrez votre plan dans l’outil de cette page.', 'Recopiez le plan dans Meta et lancez.'],
      ar: ['اختاروا منتجاً واحداً وهدفاً واحداً.', 'صفوا زبونكم: أين يعيش وعمّ يبحث؟', 'حضّروا صورة ونصاً مع الثمن.', 'حددوا الميزانية الإجمالية والمدة.', 'احفظوا خطتكم في أداة هذه الصفحة.', 'انقلوا الخطة إلى ميتا وأطلقوا الحملة.'],
      en: ['Choose a single product and a single goal.', 'Describe your customer: where do they live, what are they looking for?', 'Prepare a photo and a text with the price.', 'Decide on the total budget and duration.', 'Save your plan in the tool on this page.', 'Copy the plan into Meta and launch.'] },
    tip: l('Ne changez rien pendant les trois premiers jours.', 'لا تغيّروا شيئاً خلال الأيام الثلاثة الأولى.', 'Change nothing during the first three days.'),
  },
  {
    id: 'audience', icon: 'users',
    title: l('Choisir les bonnes personnes', 'اختيار الجمهور المناسب', 'Define your target audience'),
    intro: l('Parler à tout le monde coûte cher. Parlez à ceux qui peuvent acheter.', 'مخاطبة الجميع مكلفة. خاطبوا من يمكنه الشراء.', 'Speaking to everyone is expensive. Speak to those who can buy.'),
    steps: {
      fr: ['Pensez à vos trois meilleurs clients : qu’ont-ils en commun ?', 'Choisissez une zone où vous pouvez vraiment livrer.', 'Choisissez une tranche d’âge large, par exemple 25 à 55 ans.', 'Ajoutez deux ou trois centres d’intérêt : décoration, cuisine, voyage.', 'Vérifiez que l’audience n’est ni trop petite ni immense.'],
      ar: ['فكروا في أفضل ثلاثة زبناء: ما القاسم المشترك بينهم؟', 'اختاروا منطقة يمكنكم التوصيل إليها فعلاً.', 'اختاروا فئة عمرية واسعة، مثلاً من 25 إلى 55 سنة.', 'أضيفوا اهتمامين أو ثلاثة: الديكور، الطبخ، السفر.', 'تأكدوا أن الجمهور ليس صغيراً جداً ولا هائلاً.'],
      en: ['Think of your three best customers: what do they have in common?', 'Choose an area where you can really deliver.', 'Choose a wide age range, for example 25 to 55.', 'Add two or three interests: decoration, cooking, travel.', 'Check that the audience is neither too small nor huge.'] },
    tip: l('Pour le tourisme, visez aussi les personnes qui se trouvent en ce moment dans votre ville.', 'في السياحة، استهدفوا أيضاً الموجودين حالياً في مدينتكم.', 'For tourism, also target people who are currently in your city.'),
  },
  {
    id: 'budget', icon: 'coins',
    title: l('Fixer son budget', 'تحديد الميزانية', 'Set your advertising budget'),
    intro: l('Le bon budget est celui que vous pouvez perdre sans difficulté pendant un essai.', 'الميزانية المناسبة هي التي يمكنكم خسارتها دون صعوبة خلال التجربة.', 'The right budget is the one you can lose without difficulty during a test.'),
    steps: {
      fr: ['Décidez d’un montant total pour l’essai.', 'Divisez-le par le nombre de jours : c’est le budget par jour.', 'Calculez votre bénéfice sur une vente.', 'Divisez le budget total par ce bénéfice : c’est le nombre de ventes pour rentrer dans vos frais.', 'Si ce nombre paraît impossible, baissez le budget ou changez de produit.'],
      ar: ['حددوا مبلغاً إجمالياً للتجربة.', 'اقسموه على عدد الأيام فتحصلون على الميزانية اليومية.', 'احسبوا ربحكم في كل عملية بيع.', 'اقسموا الميزانية الإجمالية على هذا الربح: ذلك عدد المبيعات اللازم لتغطية المصاريف.', 'إذا بدا هذا العدد مستحيلاً، خفّضوا الميزانية أو غيّروا المنتج.'],
      en: ['Decide on a total amount for the test.', 'Divide it by the number of days: that is the daily budget.', 'Calculate your profit on one sale.', 'Divide the total budget by that profit: that is the number of sales needed to break even.', 'If that number seems impossible, lower the budget or change product.'] },
    tip: l('Fixez toujours une date de fin et une limite de dépenses sur le compte.', 'حددوا دائماً تاريخ نهاية وسقفاً للإنفاق في الحساب.', 'Always set an end date and a spending limit on the account.'),
  },
  {
    id: 'mesure', icon: 'chart',
    title: l('Mesurer les résultats', 'قياس النتائج', 'Measure campaign performance'),
    intro: l('Quelques chiffres suffisent pour savoir s’il faut continuer.', 'بضعة أرقام تكفي لمعرفة ما إذا كان يجب الاستمرار.', 'A few numbers are enough to know whether to continue.'),
    steps: {
      fr: ['Personnes touchées : combien ont vu la publicité.', 'Clics ou messages : combien ont montré de l’intérêt.', 'Ventes : combien ont acheté. Demandez aux clients comment ils vous ont trouvé.', 'Coût par vente : budget dépensé divisé par le nombre de ventes.', 'Comparez ce coût à votre bénéfice par vente.', 'Beaucoup de vues et peu de messages ? Changez la photo ou le texte.'],
      ar: ['الأشخاص الذين تم الوصول إليهم: كم شخصاً شاهد الإعلان.', 'النقرات أو الرسائل: كم شخصاً أبدى اهتماماً.', 'المبيعات: كم شخصاً اشترى. اسألوا الزبناء كيف وجدوكم.', 'كلفة البيع: المبلغ المنفق مقسوماً على عدد المبيعات.', 'قارنوا هذه الكلفة بربحكم في كل عملية بيع.', 'مشاهدات كثيرة ورسائل قليلة؟ غيّروا الصورة أو النص.'],
      en: ['People reached: how many saw the ad.', 'Clicks or messages: how many showed interest.', 'Sales: how many bought. Ask customers how they found you.', 'Cost per sale: budget spent divided by the number of sales.', 'Compare this cost with your profit per sale.', 'Many views but few messages? Change the photo or the text.'] },
    tip: l('Changez une seule chose à la fois, sinon vous ne saurez pas ce qui a marché.', 'غيّروا شيئاً واحداً في كل مرة، وإلا فلن تعرفوا ما الذي نجح.', 'Change one thing at a time, otherwise you will not know what worked.'),
  },
];

export type Objective = 'awareness' | 'traffic' | 'messages' | 'sales';
export const templates: {
  id: string; title: L; text: L; platform: 'facebook' | 'instagram' | 'both'; objective: Objective;
  audience: L; location: L; dailyBudget: number; days: number;
}[] = [
  { id: 'launch', title: l('Lancer un nouveau produit', 'إطلاق منتج جديد', 'Launch a new product'), text: l('Faire découvrir le produit près de chez vous et recevoir des messages.', 'التعريف بالمنتج في محيطكم والتوصل بالرسائل.', 'Let people near you discover the product and write to you.'),
    platform: 'both', objective: 'messages', audience: l('Femmes et hommes de 25 à 55 ans, intéressés par les produits du terroir', 'نساء ورجال من 25 إلى 55 سنة مهتمون بالمنتجات المجالية', 'Women and men aged 25 to 55 interested in local products'), location: l('Votre ville et 40 km autour', 'مدينتكم و40 كلم حولها', 'Your city and 40 km around'), dailyBudget: 30, days: 7 },
  { id: 'season', title: l('Promotion avant une fête', 'عرض قبل العيد', 'Promotion before a holiday'), text: l('Proposer un coffret ou une offre limitée dans les grandes villes.', 'اقتراح علبة هدايا أو عرض محدود في المدن الكبرى.', 'Offer a gift box or limited offer in the big cities.'),
    platform: 'both', objective: 'sales', audience: l('Familles de 28 à 60 ans qui achètent des cadeaux et des produits naturels', 'أسر من 28 إلى 60 سنة تشتري الهدايا والمنتجات الطبيعية', 'Families aged 28 to 60 who buy gifts and natural products'), location: l('Casablanca, Rabat, Marrakech', 'الدار البيضاء، الرباط، مراكش', 'Casablanca, Rabat, Marrakech'), dailyBudget: 60, days: 10 },
  { id: 'visitors', title: l('Attirer des visiteurs', 'جذب الزوار', 'Attract visitors'), text: l('Montrer votre lieu, vos ateliers ou votre hébergement aux voyageurs.', 'عرض مكانكم أو ورشاتكم أو إيوائكم على المسافرين.', 'Show your place, workshops or accommodation to travellers.'),
    platform: 'instagram', objective: 'awareness', audience: l('Voyageurs de 25 à 50 ans, intéressés par la nature et la culture', 'مسافرون من 25 إلى 50 سنة مهتمون بالطبيعة والثقافة', 'Travellers aged 25 to 50 interested in nature and culture'), location: l('Personnes qui voyagent au Maroc', 'أشخاص يسافرون في المغرب', 'People travelling in Morocco'), dailyBudget: 50, days: 14 },
];
