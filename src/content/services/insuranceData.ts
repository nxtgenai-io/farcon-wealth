import { ServiceDetail } from '@/types';
import { FARCON_CONFIG } from '@/content/site/config';

/**
 * Insurance services stay hidden until the licence route is confirmed in
 * FARCON_CONFIG.insurance. Local dev shows them so the copy can be reviewed.
 * Builds (vite build, prerender, og, tests) leave them out.
 */
export const INSURANCE_LICENCE_CONFIRMED = Boolean(
  FARCON_CONFIG.insurance.licensedEntity && FARCON_CONFIG.insurance.registration,
);
const DEV_PREVIEW = Boolean(import.meta.env?.DEV);
export const INSURANCE_VISIBLE = INSURANCE_LICENCE_CONFIRMED || DEV_PREVIEW;

const SHARED_FAQ = {
  question: 'Does Farcon Wealth issue the policy?',
  answer:
    'No. The policy is issued by the insurance company, in your name. Premiums are paid to the insurer, not to Farcon Wealth.',
};

const insurancePage = (
  slug: string,
  title: string,
  tagline: string,
  summary: string,
  whatItIs: string[],
  whoItIsFor: string[],
  howFarconApproaches: ServiceDetail['howFarconApproaches'],
  faqs: ServiceDetail['faqs'],
): ServiceDetail => ({
  id: slug,
  slug,
  title,
  tagline,
  summary,
  whatItIs,
  whoItIsFor,
  howFarconApproaches,
  faqs: [...faqs, SHARED_FAQ],
  // Not shown on insurance pages; required by ServiceDetail.
  primaryGoalSlug: 'wealth-creation',
  calculatorType: 'goal',
  kind: 'insurance',
});

export const INSURANCE_SERVICES: ServiceDetail[] = [
  insurancePage(
    'life-insurance',
    'Life Insurance',
    'Protection for the people who depend on you.',
    'Life cover keeps a family’s plans on track if an earning member is not there. We start with how much cover is enough, then look at which kind of plan fits.',
    [
      'Term plans: pure protection for a fixed period.',
      'Endowment, money-back and whole life plans.',
      'Pension and retirement plans.',
      'Child plans.',
      'Unit-linked insurance plans (ULIPs).',
    ],
    [
      'Earning members with a spouse, children or parents who depend on their income.',
      'Anyone with a home loan or other debt the family would have to carry.',
      'Families who want protection kept separate from their investments.',
    ],
    [
      { step: '01', title: 'Work out the cover', description: 'Income, loans, goals and existing cover decide how much protection the family needs.' },
      { step: '02', title: 'Choose the plan type', description: 'Term first for protection. Savings-linked plans only where they fit a clear need.' },
      { step: '03', title: 'Compare insurers', description: 'Premium, claim record, exclusions and riders, side by side.' },
      { step: '04', title: 'Review it', description: 'A check when income, family or loans change.' },
    ],
    [
      {
        question: 'Is a term plan better than an endowment plan?',
        answer:
          'They do different jobs. A term plan buys the most cover for the premium. An endowment plan combines cover with savings, so the cover is usually lower for the same premium. We look at what you need the policy to do first.',
      },
    ],
  ),
  insurancePage(
    'health-insurance',
    'Health Insurance',
    'Hospital bills, kept away from your savings.',
    'A single hospital stay can undo years of saving. We help you pick health cover for yourself, your family or your parents, and read the fine print before you sign.',
    [
      'Individual mediclaim.',
      'Family floater plans.',
      'Personal accident cover.',
      'Top-up cover over an existing policy.',
    ],
    [
      'Families who want one policy for everyone.',
      'People whose only cover is a group policy from their employer.',
      'Anyone buying cover for parents.',
    ],
    [
      { step: '01', title: 'Size the cover', description: 'Family size, ages, city and existing cover decide the sum insured.' },
      { step: '02', title: 'Read the fine print', description: 'Waiting periods, room-rent limits, co-pay and exclusions.' },
      { step: '03', title: 'Compare insurers', description: 'Premium, hospital network and claim record.' },
      { step: '04', title: 'Renew on time', description: 'Renewal reminders and a check that the cover still fits.' },
    ],
    [
      {
        question: 'Is my employer’s group cover enough?',
        answer:
          'It usually ends when you leave the job, and the sum insured is often small. A personal policy keeps you covered between jobs and after retirement.',
      },
    ],
  ),
  insurancePage(
    'general-insurance',
    'General Insurance',
    'Cover for property, stock and business risks.',
    'Fire, theft, breakdown or a liability claim can stop a business. We help owners see where they are exposed and place cover that fits the risk, not just the lowest premium.',
    [
      'Fire and burglary insurance.',
      'Machinery breakdown.',
      'Liability insurance.',
      'Contractor’s All Risk (CAR) and Erection All Risk (EAR).',
      'Marine insurance.',
      'Money insurance and fidelity guarantee.',
      'Cyber crime insurance.',
    ],
    [
      'Shop, factory and warehouse owners.',
      'Contractors and project companies.',
      'Businesses that hold cash, stock or customer data.',
    ],
    [
      { step: '01', title: 'Find the exposure', description: 'What could go wrong, and what it would cost the business.' },
      { step: '02', title: 'Value the risk', description: 'Sum insured, deductibles and excess set at realistic levels.' },
      { step: '03', title: 'Compare quotes', description: 'Coverage, clauses, warranties, add-ons and premium across insurers.' },
      { step: '04', title: 'Keep it current', description: 'Changes during the policy year, and a review at renewal.' },
    ],
    [
      {
        question: 'Do you arrange motor insurance?',
        answer:
          'This page covers non-motor general insurance. Ask us about motor cover when you get in touch.',
      },
    ],
  ),
  insurancePage(
    'corporate-insurance',
    'Corporate & Group Insurance',
    'Employee benefits and business cover, set up right.',
    'From a five-person team to a large workforce, we help companies set up group cover for employees and specialised cover for the business itself.',
    [
      'Group health and group personal accident.',
      'Group term life, EDLI and gratuity.',
      'Group pension and superannuation.',
      'Workmen’s / employee compensation.',
      'Directors & Officers (D&O) and professional indemnity.',
      'Surety, bid and performance bonds.',
      'Trade credit, business interruption and keyman insurance.',
    ],
    [
      'Employers setting up or renewing employee benefits.',
      'Contractors who need bonds for tenders and projects.',
      'Companies protecting directors, receivables or key people.',
    ],
    [
      { step: '01', title: 'Understand the business', description: 'Headcount, contracts, compliance needs and current policies.' },
      { step: '02', title: 'Design the cover', description: 'Benefits and limits that fit the workforce and the risk.' },
      { step: '03', title: 'Compare insurers', description: 'Terms and premium side by side, before anything is signed.' },
      { step: '04', title: 'Service the policy', description: 'Additions, deletions, renewals and claim paperwork.' },
    ],
    [
      {
        question: 'Can a small company buy group health cover?',
        answer:
          'Yes. Many insurers offer group health for small teams. The minimum team size and terms vary by insurer.',
      },
    ],
  ),
];

export const INSURANCE_GROUP = {
  id: 'insurance',
  label: 'Insurance',
  slugs: INSURANCE_SERVICES.map((service) => service.slug),
};

export const INSURANCE_LINES: Record<string, string> = {
  'life-insurance': 'Protection for the people who depend on you.',
  'health-insurance': 'Hospital bills, kept away from your savings.',
  'general-insurance': 'Property, stock and business risks.',
  'corporate-insurance': 'Employee benefits and business cover.',
};
