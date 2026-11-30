import { FARCON_SERVICES } from '@/content/services/servicesData';
import { BLOG_POSTS } from '@/content/blogs/blogData';
import { FARCON_GOALS } from '@/content/goals/goalsData';
import { FAQ_ITEMS } from '@/content/faq/faqData';
import fundBook from '@/content/funds/schemes.json';
import { SITE_URL, FARCON_CONFIG } from '@/content/site/config';
import { normalizePathname } from '@/lib/routing/normalizeRoute';

const SITE = SITE_URL;

export const PAGE_META: Record<string, { title: string; description: string }> = {
  '/': {
    title: 'Farcon Wealth | Investing, Without The Noise',
    description: 'AMFI-registered mutual fund distributor. Goal-based SIP planning, retirement, tax-saving and portfolio guidance. ARN 329006.',
  },
  '/about': {
    title: 'About Farcon Wealth | ARN 329006',
    description: 'Farcon Wealth is an AMFI-registered mutual fund distributor helping families invest with clarity, discipline and purpose.',
  },
  '/services': {
    title: 'Services | Farcon Wealth',
    description: 'Goal-based SIP planning, portfolio review, ELSS, retirement, child education and SWP guidance.',
  },
  '/goals': {
    title: 'Goals | Farcon Wealth',
    description: 'Plan for retirement, child education, wealth creation and tax saving with a goal-based mutual fund approach.',
  },
  '/calculators': {
    title: 'Calculators | Farcon Wealth',
    description: 'SIP, lumpsum, goal and retirement calculators. Illustrative estimates, not a promise of returns.',
  },
  '/calculators/sip': {
    title: 'SIP Calculator | Farcon Wealth',
    description: 'Illustrative SIP calculator. A monthly amount, a rate and a horizon. Not a promise of returns.',
  },
  '/calculators/lumpsum': {
    title: 'Lumpsum Calculator | Farcon Wealth',
    description: 'Illustrative lumpsum calculator. Not a promise of returns.',
  },
  '/calculators/goal': {
    title: 'Goal Calculator | Farcon Wealth',
    description: 'Illustrative goal calculator for a target amount and a date.',
  },
  '/calculators/retirement': {
    title: 'Retirement Calculator | Farcon Wealth',
    description: 'Illustrative retirement calculator from today’s spending and a retirement age.',
  },
  '/investor-quiz': {
    title: 'Investor Quiz | Farcon Wealth',
    description: 'A short quiz to understand the kind of mutual fund approach that may fit your horizon and comfort with risk.',
  },
  '/wealth-planner': {
    title: 'Wealth Planner | Farcon Wealth',
    description: 'Sketch a goal, a timeline and an illustrative monthly investment with Farcon Wealth’s planner.',
  },
  '/mutual-funds': {
    title: 'Mutual Funds | Farcon Wealth',
    description: 'Explore mutual fund categories. Scheme figures are educational and not a recommendation.',
  },
  '/scheme-information': {
    title: 'Scheme Information & NAV | Farcon Wealth',
    description: 'Where to read official scheme documents (SID, SAI, KIM) and check NAV and fund performance from AMFI and SEBI sources.',
  },
  '/portfolio-review': {
    title: 'Portfolio Review | Farcon Wealth',
    description: 'Request a calm review of mutual fund holdings held in your own name.',
  },
  '/investor-login': {
    title: 'Investor Login | Farcon Wealth',
    description: 'Online portfolio access is coming soon. Message Farcon Wealth on WhatsApp or request a statement.',
  },
  '/education': {
    title: 'Investor Education | Farcon Wealth',
    description: 'Short explanations of SIPs, lumpsum investing, ELSS and goal-based mutual fund planning.',
  },
  '/blogs': {
    title: 'Notes | Farcon Wealth',
    description: 'Notes on goal-based mutual fund investing from Farcon Wealth.',
  },
  '/faq': {
    title: 'FAQs | Farcon Wealth',
    description: 'Answers to common questions about Farcon Wealth, SIPs and mutual fund distribution.',
  },
  '/contact': {
    title: 'Contact | Farcon Wealth',
    description: 'Book a conversation or message Farcon Wealth on WhatsApp. ARN 329006.',
  },
  '/start-investing': {
    title: 'Start Investing | Farcon Wealth',
    description: 'A mutual fund distribution enquiry: goal, amount or SIP, horizon, risk and how you would like Farcon Wealth to reply.',
  },
  '/privacy': {
    title: 'Privacy Policy | Farcon Wealth',
    description: 'How Farcon Wealth handles personal information.',
  },
  '/terms': {
    title: 'Terms of Use | Farcon Wealth',
    description: 'Terms for using the Farcon Wealth website.',
  },
  '/disclosures': {
    title: 'Disclosures | Farcon Wealth',
    description: 'AMFI registration, ARN 329006, commission disclosure policy, and Mutual Fund risk disclosures.',
  },
  '/commission-disclosure': {
    title: 'Commission Disclosure | Farcon Wealth',
    description: 'Distributor commission framework and Regular Plan disclosures for Farcon Wealth (ARN 329006).',
  },
  '/grievance': {
    title: 'Grievance Redressal | Farcon Wealth',
    description: 'How to raise a concern or investor grievance with Farcon Wealth.',
  },
};

const NOT_FOUND_META = {
  title: 'Page not found | Farcon Wealth',
  description: 'This page is not on the Farcon Wealth site.',
};

export function metaFor(rawPath: string) {
  const path = normalizePathname(rawPath);
  if (PAGE_META[path]) return PAGE_META[path];
  if (path.startsWith('/goals/')) {
    const goal = FARCON_GOALS.find((item) => item.slug === path.slice('/goals/'.length));
    if (!goal) return NOT_FOUND_META;
    return { title: `${goal.title} | Farcon Wealth`, description: goal.description.slice(0, 160) };
  }
  if (path.startsWith('/services/')) {
    const service = FARCON_SERVICES.find((item) => item.slug === path.slice('/services/'.length));
    if (!service) return NOT_FOUND_META;
    return { title: `${service.title} | Farcon Wealth`, description: service.summary.slice(0, 160) };
  }
  if (path.startsWith('/calculators')) return PAGE_META['/calculators'];
  if (path.startsWith('/blogs/')) {
    const post = BLOG_POSTS.find((item) => item.slug === path.slice('/blogs/'.length));
    if (!post) return NOT_FOUND_META;
    return { title: post.seoTitle, description: post.seoDescription };
  }
  if (path.startsWith('/mutual-funds/')) {
    const [categorySlug, schemeSlug] = path.slice('/mutual-funds/'.length).split('/');
    const category = fundBook.categories.find((item) => item.slug === categorySlug);
    if (!category) return NOT_FOUND_META;
    const scheme = schemeSlug ? category.schemes.find((item) => item.slug === schemeSlug) : undefined;
    if (schemeSlug && !scheme) return NOT_FOUND_META;
    return {
      title: `${scheme ? scheme.name : category.name} | Farcon Wealth`,
      description: scheme
        ? `${scheme.name}. Educational category and Regular Plan distribution disclosure from Farcon Wealth (ARN 329006).`
        : category.summary,
    };
  }
  return NOT_FOUND_META;
}

export function pageH1(rawPath: string): string {
  const path = normalizePathname(rawPath);
  const fixed: Record<string, string> = {
    '/': 'Investing, without the noise.',
    '/about': 'A distributor with a planning desk.',
    '/goals': 'Your money has a purpose.',
    '/calculators': 'SIP calculator',
    '/services': 'Distribution, planned around a goal.',
    '/calculators/sip': 'SIP calculator',
    '/calculators/lumpsum': 'Lumpsum calculator',
    '/calculators/goal': 'Goal calculator',
    '/calculators/retirement': 'Retirement calculator',
    '/investor-quiz': 'Investor Fit Assessment',
    '/wealth-planner': 'See the monthly amount.',
    '/mutual-funds': 'Mutual fund categories and disclosures',
    '/scheme-information': 'Scheme information, NAV and performance',
    '/portfolio-review': 'Tell us the goal before the scheme.',
    '/investor-login': 'Investor access and folio records.',
    '/education': 'Learn, plan, and grow.',
    '/blogs': 'Notes on staying invested.',
    '/faq': 'Common questions.',
    '/contact': 'A conversation, not a pitch.',
    '/start-investing': 'Tell us the goal, then the amount.',
    '/privacy': 'Privacy Policy',
    '/terms': 'Terms of Use',
    '/disclosures': 'Regulatory Disclosures',
    '/commission-disclosure': 'Regulatory & Commission Disclosures',
    '/grievance': 'Grievance Redressal',
  };
  if (fixed[path]) return fixed[path];
  if (path.startsWith('/goals/')) return FARCON_GOALS.find((item) => item.slug === path.slice('/goals/'.length))?.title || 'Goals';
  if (path.startsWith('/services/')) return FARCON_SERVICES.find((item) => item.slug === path.slice('/services/'.length))?.title || 'Services';
  if (path.startsWith('/blogs/')) return BLOG_POSTS.find((item) => item.slug === path.slice('/blogs/'.length))?.title || 'Notes';
  if (path.startsWith('/mutual-funds/')) {
    const [categorySlug, schemeSlug] = path.slice('/mutual-funds/'.length).split('/');
    const category = fundBook.categories.find((item) => item.slug === categorySlug);
    const scheme = schemeSlug ? category?.schemes.find((item) => item.slug === schemeSlug) : undefined;
    return scheme?.name || category?.name || 'Mutual funds';
  }
  return metaFor(path).title.replace(/ \| Farcon Wealth.*$/, '');
}

export function ogImagePath(path: string): string {
  const slug = path === '/' ? 'home' : path.slice(1).replace(/\//g, '-');
  return `/og/${slug}.jpg`;
}

function crumbs(path: string) {
  const parts = path.split('/').filter(Boolean);
  const items = [{ name: 'Home', item: `${SITE}/` }];
  let acc = '';
  for (const part of parts) {
    acc += `/${part}`;
    const name = metaFor(acc).title.replace(/ \| Farcon Wealth$/, '');
    items.push({ name, item: `${SITE}${acc}` });
  }
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((crumb, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: crumb.name,
      item: crumb.item,
    })),
  };
}

function faqEntries(path: string): { question: string; answer: string }[] {
  if (path === '/faq' || path === '/education') return FAQ_ITEMS.map((item) => ({ question: item.question, answer: item.answer }));
  if (path === '/services') {
    return FARCON_SERVICES.flatMap((service) => service.faqs.slice(0, 1));
  }
  if (path.startsWith('/services/')) {
    return FARCON_SERVICES.find((item) => item.slug === path.slice('/services/'.length))?.faqs || [];
  }
  return [];
}

const ORG = {
  name: 'Farcon Wealth',
  legalName: 'Farcon Wealth Private Limited',
  url: `${SITE}/`,
  logo: `${SITE}/brand/farcon-logo-512.png`,
  email: 'hello@farconwealth.com',
  telephone: FARCON_CONFIG.phoneNumbers,
  identifier: 'ARN 329006',
  address: {
    '@type': 'PostalAddress',
    streetAddress: '4th Floor, Unison Tower, Near Rajeev Nagar Crossing, Atal Path',
    addressLocality: 'Patna',
    addressRegion: 'Bihar',
    postalCode: '800013',
    addressCountry: 'IN',
  },
};

export function jsonLdFor(path: string) {
  const meta = metaFor(path);
  const url = `${SITE}${path === '/' ? '/' : path}`;
  const graph: object[] = [
    { '@type': 'Organization', ...ORG },
    { '@type': 'FinancialService', ...ORG, description: meta.description },
    { '@type': 'WebSite', name: 'Farcon Wealth', url: `${SITE}/` },
    { '@type': 'WebPage', name: meta.title, description: meta.description, url },
    crumbs(path),
  ];
  const faqs = faqEntries(path);
  if (faqs.length) {
    graph.push({
      '@type': 'FAQPage',
      mainEntity: faqs.map((item) => ({
        '@type': 'Question',
        name: item.question,
        acceptedAnswer: { '@type': 'Answer', text: item.answer },
      })),
    });
  }
  const post = path.startsWith('/blogs/') ? BLOG_POSTS.find((item) => item.slug === path.slice('/blogs/'.length)) : undefined;
  if (post) {
    graph.push({
      '@type': 'Article',
      headline: post.title,
      description: post.seoDescription,
      datePublished: post.publishedDate,
      image: `${SITE}${ogImagePath(path)}`,
      author: { '@type': 'Organization', name: 'Farcon Wealth' },
      publisher: { '@type': 'Organization', name: 'Farcon Wealth', logo: ORG.logo },
    });
  }
  return { '@context': 'https://schema.org', '@graph': graph };
}

export function seoEntries() {
  const paths = new Set<string>(Object.keys(PAGE_META));
  FARCON_SERVICES.forEach((item) => paths.add(`/services/${item.slug}`));
  FARCON_GOALS.forEach((item) => paths.add(`/goals/${item.slug}`));
  BLOG_POSTS.forEach((item) => paths.add(`/blogs/${item.slug}`));
  fundBook.categories.forEach((category) => {
    paths.add(`/mutual-funds/${category.slug}`);
  });
  return [...paths].map((path) => {
    const meta = metaFor(path);
    return {
      path,
      title: meta.title,
      description: meta.description,
      url: `${SITE}${path === '/' ? '/' : path}`,
      h1: pageH1(path),
      image: `${SITE}${ogImagePath(path)}`,
      jsonLd: jsonLdFor(path),
    };
  });
}
