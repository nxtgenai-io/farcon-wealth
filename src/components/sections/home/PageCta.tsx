import React from 'react';
import { Flag, Sprout, Target, ArrowRight } from 'lucide-react';
import { FARCON_CONFIG } from '@/content/site/config';

export const PageCta: React.FC<{ onBook: () => void }> = ({ onBook }) => {
  const whatsapp = `https://wa.me/${FARCON_CONFIG.whatsappNumber}`;
  return (
    <section className="hf-cta">
      <picture>
        <source media="(max-width: 599px)" srcSet="/images/home/cta-family-portrait.webp" width={488} height={813} />
        <img
          className="bg is-family"
          src="/images/home/cta-family-800.webp"
          srcSet="/images/home/cta-family-800.webp 800w, /images/home/cta-family-1440.webp 1440w, /images/home/cta-family-1935.webp 1935w"
          sizes="(max-width: 1279px) 200vw, 100vw"
          alt="Three generations of a family smiling together on a sofa at home"
          width={1935}
          height={813}
          loading="eager"
          fetchPriority="low"
          decoding="async"
        />
      </picture>
      <div className="hf-cta-scrim" />
      <div className="hf-cta-inner">
        <div>
          <span className="hf-eye">Ready to take the next step?</span>
          <h2>Let&apos;s build your financial future, together.</h2>
          <p>Speak with our AMFI-registered distributor team about your goals, time horizon, and investment plan.</p>
          <div className="hf-cta-row">
            <button type="button" className="hf-btn hf-btn-gold" onClick={onBook}>
              Talk to Our Team <ArrowRight size={16} />
            </button>
            <a className="hf-btn hf-btn-white" href={whatsapp} target="_blank" rel="noreferrer">Chat on WhatsApp</a>
          </div>
        </div>
        <ol className="hf-path">
          <li><span><Target size={16} /></span> Your Goals</li>
          <li><span><Sprout size={16} /></span> Our Guidance</li>
          <li><span><Flag size={16} /></span> A Brighter Tomorrow</li>
        </ol>
      </div>
    </section>
  );
};
