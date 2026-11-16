import { Heart, MapPinned, MessageCircle, Trophy, UserRound, type LucideIcon } from 'lucide-react';

export type NavItem = { to: string; label: string; icon: LucideIcon; end?: boolean };

/** Main navigation: exactly these five entries, in this order (SRS 4.2.3). */
export const NAV_ITEMS: readonly NavItem[] = [
  { to: '/', label: 'Karte', icon: MapPinned, end: true },
  { to: '/spiele', label: 'Meine Spiele', icon: Trophy },
  { to: '/chats', label: 'Chats', icon: MessageCircle },
  { to: '/favoriten', label: 'Lieblingsplätze', icon: Heart },
  { to: '/profil', label: 'Profil', icon: UserRound },
];
