import type { Locale } from '@/lib/i18n/config';

type L = Record<Locale, string>;
const l = (fr: string, ar: string, en: string): L => ({ fr, ar, en });

export type AreaId = 'presence' | 'social' | 'branding' | 'photo' | 'communication' | 'website' | 'ecommerce' | 'ads' | 'crm';
export type Area = {
  id: AreaId;
  name: L;
  questions: { id: string; text: L; options: { label: L; points: number }[] }[];
  strength: L;
  weakness: L;
  action: L;
  service: string; // slug of the recommended service
  stage: 1 | 2 | 3; // earliest roadmap stage where this area makes sense
};

const no = l('Non', 'لا', 'No');
const yes = l('Oui', 'نعم', 'Yes');

export const areas: Area[] = [
  {
    id: 'presence', stage: 1, service: 'audit-conseil',
    name: l('Présence en ligne', 'الحضور على الإنترنت', 'Online presence'),
    questions: [
      { id: 'presence1', text: l('Si on cherche votre nom sur Google, que trouve-t-on ?', 'إذا بحثنا عن اسمكم في غوغل، ماذا نجد؟', 'If someone searches for your name on Google, what do they find?'),
        options: [
          { label: l('Rien, ou je ne sais pas', 'لا شيء، أو لا أعرف', 'Nothing, or I don’t know'), points: 0 },
          { label: l('Quelques traces', 'بعض المعلومات المتفرقة', 'A few traces'), points: 50 },
          { label: l('Nos vraies informations', 'معلوماتنا الصحيحة', 'Our real information'), points: 100 } ] },
      { id: 'presence2', text: l('Êtes-vous sur Google Maps ?', 'هل أنتم موجودون على خرائط غوغل؟', 'Are you on Google Maps?'),
        options: [
          { label: no, points: 0 },
          { label: l('Oui, mais incomplet', 'نعم، لكن غير مكتمل', 'Yes, but incomplete'), points: 50 },
          { label: l('Oui, avec photos et horaires', 'نعم، مع الصور وأوقات العمل', 'Yes, with photos and opening hours'), points: 100 } ] },
    ],
    strength: l('On vous trouve facilement en ligne.', 'من السهل العثور عليكم على الإنترنت.', 'People find you easily online.'),
    weakness: l('Un client qui vous cherche en ligne ne vous trouve pas facilement.', 'الزبون الذي يبحث عنكم على الإنترنت لا يجدكم بسهولة.', 'A customer who looks for you online does not find you easily.'),
    action: l('Créez votre fiche Google gratuite avec adresse, téléphone, horaires et cinq photos.', 'أنشئوا بطاقتكم المجانية على غوغل مع العنوان والهاتف وأوقات العمل وخمس صور.', 'Create your free Google listing with address, phone, opening hours and five photos.'),
  },
  {
    id: 'social', stage: 1, service: 'contenu-ia',
    name: l('Facebook et Instagram', 'فيسبوك وإنستغرام', 'Facebook and Instagram'),
    questions: [
      { id: 'social1', text: l('Avez-vous une page professionnelle ?', 'هل لديكم صفحة مهنية؟', 'Do you have a business page?'),
        options: [
          { label: no, points: 0 },
          { label: l('Seulement un profil personnel', 'حساب شخصي فقط', 'Only a personal profile'), points: 35 },
          { label: l('Oui, une page', 'نعم، صفحة واحدة', 'Yes, one page'), points: 70 },
          { label: l('Oui, Facebook et Instagram', 'نعم، فيسبوك وإنستغرام', 'Yes, Facebook and Instagram'), points: 100 } ] },
      { id: 'social2', text: l('À quel rythme publiez-vous ?', 'ما وتيرة نشركم؟', 'How often do you post?'),
        options: [
          { label: l('Jamais ou presque', 'أبداً تقريباً', 'Never or almost never'), points: 0 },
          { label: l('Une ou deux fois par mois', 'مرة أو مرتين في الشهر', 'Once or twice a month'), points: 40 },
          { label: l('Chaque semaine', 'كل أسبوع', 'Every week'), points: 80 },
          { label: l('Plusieurs fois par semaine', 'عدة مرات في الأسبوع', 'Several times a week'), points: 100 } ] },
    ],
    strength: l('Vous êtes actifs sur les réseaux sociaux.', 'أنتم نشيطون على شبكات التواصل.', 'You are active on social media.'),
    weakness: l('Vos pages sont absentes ou peu actives.', 'صفحاتكم غائبة أو قليلة النشاط.', 'Your pages are missing or rarely active.'),
    action: l('Publiez deux fois par semaine. Préparez vos textes à l’avance avec le Studio.', 'انشروا مرتين في الأسبوع، وحضّروا نصوصكم مسبقاً بالاستوديو.', 'Post twice a week. Prepare your texts in advance with the Studio.'),
  },
  {
    id: 'branding', stage: 1, service: 'audit-conseil',
    name: l('Image de marque', 'الهوية البصرية', 'Branding'),
    questions: [
      { id: 'branding1', text: l('Avez-vous un logo ?', 'هل لديكم شعار؟', 'Do you have a logo?'),
        options: [
          { label: no, points: 0 },
          { label: l('Oui, mais ancien ou de mauvaise qualité', 'نعم، لكنه قديم أو ضعيف الجودة', 'Yes, but old or poor quality'), points: 50 },
          { label: l('Oui, clair et utilisé partout', 'نعم، واضح ومستعمل في كل مكان', 'Yes, clear and used everywhere'), points: 100 } ] },
      { id: 'branding2', text: l('Vos étiquettes et vos pages ont-elles les mêmes couleurs ?', 'هل لملصقاتكم وصفحاتكم الألوان نفسها؟', 'Do your labels and pages share the same colours?'),
        options: [ { label: no, points: 0 }, { label: l('En partie', 'جزئياً', 'Partly'), points: 50 }, { label: yes, points: 100 } ] },
    ],
    strength: l('Votre image est reconnaissable.', 'هويتكم سهلة التمييز.', 'Your image is recognisable.'),
    weakness: l('Votre image change d’un support à l’autre, on vous reconnaît mal.', 'هويتكم تتغير من مكان لآخر ويصعب تمييزكم.', 'Your image changes from place to place, so people struggle to recognise you.'),
    action: l('Choisissez un logo simple et deux couleurs, puis utilisez-les partout.', 'اختاروا شعاراً بسيطاً ولونين، واستعملوها في كل مكان.', 'Choose a simple logo and two colours, then use them everywhere.'),
  },
  {
    id: 'photo', stage: 1, service: 'formation',
    name: l('Photos des produits', 'صور المنتجات', 'Product photography'),
    questions: [
      { id: 'photo1', text: l('Comment sont vos photos de produits ?', 'كيف هي صور منتجاتكم؟', 'What are your product photos like?'),
        options: [
          { label: l('Nous n’en avons pas', 'ليست لدينا صور', 'We have none'), points: 0 },
          { label: l('Prises vite, souvent sombres', 'مأخوذة بسرعة وغالباً مظلمة', 'Taken quickly, often dark'), points: 35 },
          { label: l('Claires, avec un fond simple', 'واضحة وبخلفية بسيطة', 'Clear, with a simple background'), points: 75 },
          { label: l('Professionnelles', 'احترافية', 'Professional'), points: 100 } ] },
      { id: 'photo2', text: l('Combien de vos produits ont une photo récente ?', 'كم من منتجاتكم لها صورة حديثة؟', 'How many of your products have a recent photo?'),
        options: [
          { label: l('Aucun', 'لا شيء', 'None'), points: 0 },
          { label: l('Quelques-uns', 'بعضها', 'Some'), points: 50 },
          { label: l('Presque tous', 'كلها تقريباً', 'Almost all'), points: 100 } ] },
    ],
    strength: l('Vos photos donnent envie.', 'صوركم جذابة.', 'Your photos are appealing.'),
    weakness: l('Vos photos ne montrent pas la vraie qualité de vos produits.', 'صوركم لا تُظهر الجودة الحقيقية لمنتجاتكم.', 'Your photos do not show the real quality of your products.'),
    action: l('Suivez le cours photo et refaites vos cinq produits principaux près d’une fenêtre.', 'تابعوا دورة التصوير وأعيدوا تصوير أهم خمسة منتجات قرب نافذة.', 'Follow the photo course and retake your five main products next to a window.'),
  },
  {
    id: 'communication', stage: 1, service: 'contenu-ia',
    name: l('Communication', 'التواصل', 'Digital communication'),
    questions: [
      { id: 'communication1', text: l('Vos publications expliquent-elles l’origine et le prix de vos produits ?', 'هل تشرح منشوراتكم أصل منتجاتكم وثمنها؟', 'Do your posts explain where your products come from and their price?'),
        options: [ { label: l('Rarement', 'نادراً', 'Rarely'), points: 0 }, { label: l('Parfois', 'أحياناً', 'Sometimes'), points: 50 }, { label: l('Toujours', 'دائماً', 'Always'), points: 100 } ] },
      { id: 'communication2', text: l('En combien de temps répondez-vous aux messages ?', 'كم تستغرقون للرد على الرسائل؟', 'How quickly do you reply to messages?'),
        options: [
          { label: l('Plusieurs jours', 'عدة أيام', 'Several days'), points: 0 },
          { label: l('Dans la journée', 'في اليوم نفسه', 'Within the day'), points: 65 },
          { label: l('En moins de deux heures', 'في أقل من ساعتين', 'In less than two hours'), points: 100 } ] },
    ],
    strength: l('Vos messages sont clairs et vous répondez vite.', 'رسائلكم واضحة وردودكم سريعة.', 'Your messages are clear and you reply fast.'),
    weakness: l('Les clients manquent d’informations ou attendent trop longtemps une réponse.', 'تنقص الزبناءَ معلومات أو ينتظرون الجواب طويلاً.', 'Customers lack information or wait too long for a reply.'),
    action: l('Ajoutez toujours le prix, le lieu et un contact. Fixez deux moments par jour pour répondre.', 'أضيفوا دائماً الثمن والمكان ووسيلة الاتصال، وحددوا وقتين في اليوم للرد.', 'Always add the price, the place and a contact. Set two moments a day to reply.'),
  },
  {
    id: 'website', stage: 2, service: 'site-ecommerce',
    name: l('Site web', 'الموقع الإلكتروني', 'Website'),
    questions: [
      { id: 'website1', text: l('Avez-vous un site web ?', 'هل لديكم موقع إلكتروني؟', 'Do you have a website?'),
        options: [ { label: no, points: 0 }, { label: l('Oui, mais pas à jour', 'نعم، لكنه غير محيّن', 'Yes, but not up to date'), points: 50 }, { label: l('Oui, à jour', 'نعم، ومحيّن', 'Yes, up to date'), points: 100 } ] },
      { id: 'website2', text: l('Pouvez-vous envoyer un lien qui présente tous vos produits ?', 'هل يمكنكم إرسال رابط يعرض كل منتجاتكم؟', 'Can you send a link that shows all your products?'),
        options: [ { label: no, points: 0 }, { label: l('Oui, un catalogue WhatsApp ou PDF', 'نعم، كتالوغ واتساب أو PDF', 'Yes, a WhatsApp or PDF catalog'), points: 60 }, { label: l('Oui, une page web', 'نعم، صفحة على الويب', 'Yes, a web page'), points: 100 } ] },
    ],
    strength: l('Votre site présente bien votre activité.', 'موقعكم يقدّم نشاطكم بشكل جيد.', 'Your website presents your business well.'),
    weakness: l('Vous n’avez pas d’adresse à vous sur internet.', 'ليس لديكم عنوان خاص بكم على الإنترنت.', 'You have no address of your own on the internet.'),
    action: l('Commencez par un site de présentation avec vos produits et vos contacts.', 'ابدؤوا بموقع تعريفي يضم منتجاتكم ومعلومات الاتصال.', 'Start with a presentation website showing your products and contacts.'),
  },
  {
    id: 'ecommerce', stage: 3, service: 'site-ecommerce',
    name: l('Vente en ligne', 'البيع عبر الإنترنت', 'E-commerce'),
    questions: [
      { id: 'ecommerce1', text: l('Un client d’une autre ville peut-il commander chez vous ?', 'هل يستطيع زبون من مدينة أخرى أن يطلب منكم؟', 'Can a customer from another city order from you?'),
        options: [ { label: no, points: 0 }, { label: l('Oui, par message ou téléphone', 'نعم، برسالة أو بالهاتف', 'Yes, by message or phone'), points: 60 }, { label: l('Oui, sur une boutique en ligne', 'نعم، من متجر إلكتروني', 'Yes, in an online store'), points: 100 } ] },
      { id: 'ecommerce2', text: l('Avez-vous une solution de livraison et de paiement ?', 'هل لديكم حل للتوصيل والأداء؟', 'Do you have a delivery and payment solution?'),
        options: [ { label: no, points: 0 }, { label: l('L’un des deux', 'واحد منهما', 'One of the two'), points: 50 }, { label: l('Les deux', 'كلاهما', 'Both'), points: 100 } ] },
    ],
    strength: l('Vous savez vendre et livrer à distance.', 'تستطيعون البيع والتوصيل عن بعد.', 'You can sell and deliver remotely.'),
    weakness: l('Vos ventes dépendent encore des clients qui se déplacent.', 'مبيعاتكم ما زالت رهينة بالزبناء الذين يتنقلون إليكم.', 'Your sales still depend on customers coming to you.'),
    action: l('Choisissez un transporteur et le paiement à la livraison, puis ouvrez une petite boutique avec vos meilleurs produits.', 'اختاروا شركة توصيل والأداء عند الاستلام، ثم افتحوا متجراً صغيراً بأفضل منتجاتكم.', 'Choose a carrier and cash on delivery, then open a small store with your best products.'),
  },
  {
    id: 'ads', stage: 2, service: 'publicite',
    name: l('Publicité en ligne', 'الإعلان عبر الإنترنت', 'Digital advertising'),
    questions: [
      { id: 'ads1', text: l('Avez-vous déjà fait une publicité sur Facebook ou Instagram ?', 'هل سبق أن قمتم بإعلان على فيسبوك أو إنستغرام؟', 'Have you ever run an ad on Facebook or Instagram?'),
        options: [ { label: l('Jamais', 'أبداً', 'Never'), points: 0 }, { label: l('Une ou deux fois', 'مرة أو مرتين', 'Once or twice'), points: 50 }, { label: l('Régulièrement', 'بانتظام', 'Regularly'), points: 100 } ] },
      { id: 'ads2', text: l('Savez-vous ce que vos publicités ont rapporté ?', 'هل تعرفون ما جلبته لكم إعلاناتكم؟', 'Do you know what your ads brought in?'),
        options: [ { label: l('Non, ou pas de publicité', 'لا، أو لا توجد إعلانات', 'No, or no ads'), points: 0 }, { label: l('À peu près', 'تقريباً', 'Roughly'), points: 50 }, { label: l('Oui, je suis les chiffres', 'نعم، أتابع الأرقام', 'Yes, I follow the numbers'), points: 100 } ] },
    ],
    strength: l('Vous utilisez la publicité et vous en suivez les résultats.', 'تستعملون الإعلانات وتتابعون نتائجها.', 'You use advertising and follow its results.'),
    weakness: l('Vous n’utilisez pas encore la publicité, ou sans en mesurer l’effet.', 'لا تستعملون الإعلانات بعد، أو لا تقيسون أثرها.', 'You do not use advertising yet, or not in a measured way.'),
    action: l('Préparez une première campagne de sept jours avec un petit budget et un seul produit.', 'حضّروا حملة أولى من سبعة أيام بميزانية صغيرة ومنتج واحد.', 'Prepare a first seven-day campaign with a small budget and a single product.'),
  },
  {
    id: 'crm', stage: 2, service: 'formation',
    name: l('Relation client', 'العلاقة مع الزبناء', 'Customer relationship'),
    questions: [
      { id: 'crm1', text: l('Gardez-vous les contacts de vos clients ?', 'هل تحتفظون بأرقام زبنائكم؟', 'Do you keep your customers’ contact details?'),
        options: [ { label: no, points: 0 }, { label: l('Oui, dans mon téléphone', 'نعم، في هاتفي', 'Yes, in my phone'), points: 50 }, { label: l('Oui, dans une liste organisée', 'نعم، في لائحة منظمة', 'Yes, in an organised list'), points: 100 } ] },
      { id: 'crm2', text: l('Recontactez-vous vos anciens clients ?', 'هل تعاودون الاتصال بزبنائكم السابقين؟', 'Do you contact past customers again?'),
        options: [ { label: l('Jamais', 'أبداً', 'Never'), points: 0 }, { label: l('Parfois', 'أحياناً', 'Sometimes'), points: 50 }, { label: l('Oui, pour chaque nouveauté', 'نعم، عند كل جديد', 'Yes, for every new product'), points: 100 } ] },
    ],
    strength: l('Vous gardez le lien avec vos clients.', 'تحافظون على صلتكم بزبنائكم.', 'You keep in touch with your customers.'),
    weakness: l('Vos anciens clients ne reçoivent pas de nouvelles de vous.', 'زبناؤكم السابقون لا يتوصلون بأخباركم.', 'Your past customers do not hear from you.'),
    action: l('Installez WhatsApp Business et classez vos clients avec des étiquettes.', 'ثبّتوا واتساب للأعمال وصنّفوا زبناءكم بالملصقات.', 'Install WhatsApp Business and sort your customers with labels.'),
  },
];

export const levels: { min: number; name: L; text: L }[] = [
  { min: 80, name: l('Avancé', 'متقدم', 'Advanced'), text: l('Votre activité est bien installée en ligne. Il s’agit maintenant de vendre plus et de mesurer.', 'نشاطكم راسخ على الإنترنت. المطلوب الآن بيع أكثر وقياس النتائج.', 'Your business is well established online. The next step is to sell more and measure.') },
  { min: 55, name: l('En bonne voie', 'على الطريق الصحيح', 'On track'), text: l('Les bases sont là. Quelques actions bien choisies feront une vraie différence.', 'الأسس موجودة، وبعض الخطوات المختارة بعناية ستُحدث فرقاً حقيقياً.', 'The basics are there. A few well-chosen actions will make a real difference.') },
  { min: 25, name: l('En construction', 'قيد البناء', 'Under construction'), text: l('Vous avez commencé. En avançant dans l’ordre, vous progresserez vite.', 'لقد بدأتم. إذا تقدمتم بالترتيب فستتحسنون بسرعة.', 'You have started. By moving in order you will progress quickly.') },
  { min: 0, name: l('Premiers pas', 'الخطوات الأولى', 'First steps'), text: l('Tout est à construire, et c’est une bonne nouvelle : les premières actions sont gratuites.', 'كل شيء قابل للبناء، والخبر الجيد أن الخطوات الأولى مجانية.', 'Everything is still to be built, and the good news is that the first actions are free.') },
];

export const stageNames: Record<1 | 2 | 3, L> = {
  1: l('Ce mois-ci', 'هذا الشهر', 'This month'),
  2: l('Dans trois mois', 'خلال ثلاثة أشهر', 'Within three months'),
  3: l('Dans six mois', 'خلال ستة أشهر', 'Within six months'),
};
export const keepGoing = l('Gardez ce qui marche et refaites votre audit pour mesurer vos progrès.', 'حافظوا على ما ينجح وأعيدوا التشخيص لقياس تقدمكم.', 'Keep what works and retake your audit to measure your progress.');
