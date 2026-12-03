import React from 'react';
import {
  ArrowDownToLine,
  ArrowRight,
  Building2,
  CalendarClock,
  ClipboardCheck,
  GraduationCap,
  HeartPulse,
  HeartHandshake,
  Landmark,
  Layers,
  Receipt,
  ShieldCheck,
  Sprout,
  Target,
  TreePalm,
  Wallet,
  type LucideIcon,
} from 'lucide-react';
import { RoutePath } from '@/types';
import { FARCON_CONFIG } from '@/content/site/config';
import { FARCON_SERVICES } from '@/content/services/servicesData';
import { SERVICE_GROUPS, SERVICE_LINES } from '@/content/services/serviceGroups';

const ICONS: Record<string, LucideIcon> = {
  'sip-planning': CalendarClock,
  'goal-based-planning': Target,
  retirement: TreePalm,
  'child-education': GraduationCap,
  'wealth-creation': Sprout,
  'mutual-fund-distribution': Landmark,
  lumpsum: Wallet,
  elss: Receipt,
  swp: ArrowDownToLine,
  'investment-solutions': Layers,
  'portfolio-review': ClipboardCheck,
  'life-insurance': HeartHandshake,
  'health-insurance': HeartPulse,
  'general-insurance': ShieldCheck,
  'corporate-insurance': Building2,
};

const STROKE = 1.75;

interface ServiceShowcaseProps {
  navigate: (path: RoutePath) => void;
  /** full: heading, trust panel, cards, CTAs. cards: grouped cards. menu: compact grouped links. */
  variant?: 'full' | 'cards' | 'menu';
  heading?: 'h1' | 'h2';
}

const bySlug = new Map(FARCON_SERVICES.map((service) => [service.slug, service]));

export const ServiceShowcase: React.FC<ServiceShowcaseProps> = ({
  navigate,
  variant = 'full',
  heading = 'h2',
}) => {
  const go = (slug: string) => navigate(`/services/${slug}` as RoutePath);

  if (variant === 'menu') {
    // Three columns: Review and Insurance share the last one so the panel keeps its width.
    const columns = [...SERVICE_GROUPS.slice(0, 2).map((group) => [group]), SERVICE_GROUPS.slice(2)];
    return (
      <div className="svc-menu">
        {columns.map((groups) => (
          <div key={groups.map((group) => group.id).join('-')} className="svc-menu-col">
            {groups.map((group) => (
              <div key={group.id} className="svc-menu-group">
                <p className="svc-kicker">{group.label}</p>
                {group.slugs.map((slug) => {
                  const service = bySlug.get(slug);
                  const Icon = ICONS[slug] ?? Target;
                  if (!service) return null;
                  return (
                    <button key={slug} type="button" onClick={() => go(slug)}>
                      <span className="svc-ico" aria-hidden="true">
                        <Icon size={16} strokeWidth={STROKE} />
                      </span>
                      <span>{service.title}</span>
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        ))}
      </div>
    );
  }

  const Title = heading;
  const displayGroups = SERVICE_GROUPS.filter((group) => group.id === 'planning' || group.id === 'investing' || group.id === 'insurance');

  return (
    <div className={`svc-show${variant === 'cards' ? ' is-cards' : ''}`}>
      {variant === 'full' && (
        <div className="svc-head">
          <div className="svc-intro">
            <span className="hf-eye">Services</span>
            <Title>Goal Planning &amp; Mutual Fund Distribution</Title>
            <p className="hf-lede">
              Whatever you’re planning for your future, Farcon Wealth helps align mutual fund categories to your timeline.
            </p>
            <p className="hf-note" style={{ marginTop: 6 }}>
              AMFI-registered Mutual Fund Distributor · ARN {FARCON_CONFIG.arn} (Regular Plans). We do not provide investment advice under SEBI Investment Adviser Regulations.
            </p>
          </div>
        </div>
      )}

      {displayGroups.map((group) => (
        <div key={group.id} className="svc-group">
          <p className="svc-kicker">{group.label}</p>
          <div className={`svc-grid${group.slugs.length === 5 ? ' is-five' : ''}${group.slugs.length === 4 ? ' is-four' : ''}`}>
            {group.slugs.map((slug) => {
              const service = bySlug.get(slug);
              const Icon = ICONS[slug] ?? Target;
              if (!service) return null;
              return (
                <button
                  key={slug}
                  type="button"
                  className="svc-card"
                  onClick={() => go(slug)}
                  aria-label={`${service.title} - Explore`}
                >
                  <div className="svc-card-top">
                    <span className="svc-ico" aria-hidden="true">
                      <Icon size={18} strokeWidth={STROKE} />
                    </span>
                    <span className="svc-arrow-badge" aria-hidden="true">
                      <ArrowRight size={13} strokeWidth={STROKE} />
                    </span>
                  </div>
                  <div className="svc-card-body">
                    <strong className="svc-card-title">{service.title}</strong>
                    <span className="svc-card-desc">{SERVICE_LINES[slug] || service.tagline}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      ))}

      {variant === 'full' && (
        <div className="hf-cta-row svc-ctas">
          <button type="button" className="hf-btn hf-btn-green" onClick={() => navigate('/start-investing')}>Start investing</button>
          <button type="button" className="hf-btn hf-btn-outline" onClick={() => navigate('/portfolio-review')}>Request a portfolio review</button>
        </div>
      )}
    </div>
  );
};
