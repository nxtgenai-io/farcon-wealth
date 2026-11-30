import { RoutePath } from '@/types';
import { FARCON_SERVICES } from '@/content/services/servicesData';
import { SERVICE_GROUPS } from '@/content/services/serviceGroups';

export type NavChild = { label: string; href: string };

/**
 * Primary navigation, mirroring the site requirements: Home, About Us,
 * Our Services, Mutual Fund Section, Calculators, Investor Education and
 * Contact. Items marked `later` move into "More" on narrower desktops.
 * Child hrefs may carry a #section for in-page targets.
 */
export const PRIMARY_NAV: { label: string; href: RoutePath; short: string; later?: boolean; children?: NavChild[] }[] = [
  { label: 'Home', short: 'Home', href: '/' },
  { label: 'About Us', short: 'About', href: '/about', later: true },
  { label: 'Services', short: 'Services', href: '/services' },
  {
    label: 'Mutual Funds',
    short: 'Mutual Funds',
    href: '/mutual-funds',
    children: [
      { label: 'Fund Categories', href: '/mutual-funds' },
      { label: 'Scheme Information', href: '/scheme-information#documents' },
      { label: 'NAV & Performance', href: '/scheme-information#nav' },
    ],
  },
  {
    label: 'Calculators',
    short: 'Calculators',
    href: '/calculators',
    children: [
      { label: 'SIP Calculator', href: '/calculators/sip' },
      { label: 'Lumpsum Calculator', href: '/calculators/lumpsum' },
      { label: 'Goal Calculator', href: '/calculators/goal' },
      { label: 'Retirement Calculator', href: '/calculators/retirement' },
      { label: 'Wealth Planner', href: '/wealth-planner' },
      { label: 'Risk Profile Quiz', href: '/investor-quiz' },
    ],
  },
  {
    label: 'Investor Education',
    short: 'Learn',
    href: '/education',
    children: [
      { label: 'Education Hub', href: '/education' },
      { label: 'Goal Guides', href: '/goals' },
      { label: 'Blogs', href: '/blogs' },
      { label: 'FAQs', href: '/faq' },
      { label: 'Videos', href: '/education#videos' },
      { label: 'Downloads', href: '/education#downloads' },
    ],
  },
  { label: 'Contact Us', short: 'Contact', href: '/contact', later: true },
];

/** Every navigable page in the menu, flattened for the search box. */
export const NAV_SEARCH_ITEMS: { label: string; href: string }[] = PRIMARY_NAV.flatMap((item) => [
  { label: item.label, href: item.href as string },
  ...(item.children ?? []).filter((child) => child.href !== item.href),
]);

export const SERVICE_LINKS: { label: string; href: RoutePath }[] = SERVICE_GROUPS.flatMap((group) =>
  group.slugs.flatMap((slug) => {
    const service = FARCON_SERVICES.find((item) => item.slug === slug);
    if (!service) return [];
    return [{ label: service.title, href: `/services/${slug}` as RoutePath }];
  }),
);
