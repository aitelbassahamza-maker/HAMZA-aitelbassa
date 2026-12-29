import { Camera, ChartColumn, ClipboardCheck, Coins, Compass, Globe, GraduationCap, House, ListChecks, Megaphone, MessagesSquare, Palette, Phone, Settings, Sparkles, Store, Tag, ThumbsUp, Users, CreditCard, LifeBuoy, PackageSearch, Inbox, type LucideIcon } from 'lucide-react';

/** Icons are chosen by name in the database (courses) and in the content files. */
const icons: Record<string, LucideIcon> = {
  camera: Camera, chart: ChartColumn, audit: ClipboardCheck, coins: Coins, compass: Compass, websites: Globe, 'graduation-cap': GraduationCap, training: GraduationCap,
  overview: House, 'list-checks': ListChecks, megaphone: Megaphone, ads: Megaphone, messages: MessagesSquare, palette: Palette, phone: Phone, settings: Settings,
  sparkles: Sparkles, studio: Sparkles, store: Store, business: Store, plans: Tag, 'thumbs-up': ThumbsUp, users: Users, clients: Users, billing: CreditCard, support: LifeBuoy, product: PackageSearch, requests: Inbox,
  audits: ClipboardCheck, courses: GraduationCap,
  'contenu-ia': Sparkles, publicite: Megaphone, 'site-ecommerce': Globe, formation: GraduationCap, 'audit-conseil': ClipboardCheck,
};
export function Icon({ name, className = 'size-5' }: { name: string; className?: string }) {
  const Glyph = icons[name] ?? GraduationCap;
  return <Glyph className={className} aria-hidden strokeWidth={1.8} />;
}
export const courseIcons = ['compass', 'messages', 'palette', 'sparkles', 'camera', 'megaphone', 'store', 'phone', 'graduation-cap'];
