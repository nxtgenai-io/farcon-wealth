import React from 'react';
import { FARCON_CONFIG } from '@/content/site/config';

interface BrandLockupProps {
  tone?: 'dark' | 'light';
  size?: 'header' | 'footer';
  onClick?: () => void;
}

export const BrandLockup: React.FC<BrandLockupProps> = ({
  tone = 'dark',
  size = 'header',
  onClick,
}) => {
  const isFooter = size === 'footer';
  const sub = tone === 'light' ? 'rgba(247,244,236,0.92)' : '#3d4a40';

  return (
    <button
      type="button"
      className={`fw-lockup ${isFooter ? 'is-footer' : 'is-header'}`}
      onClick={onClick}
      aria-label="Farcon Wealth"
    >
      {isFooter ? (
        <>
          <picture className="fw-lockup-media">
            <source type="image/webp" srcSet="/brand/farcon-logo-64.webp 1x, /brand/farcon-logo-128.webp 2x" />
            <img
              className="fw-lockup-logo"
              src="/brand/farcon-logo-64.png"
              srcSet="/brand/farcon-logo-64.png 1x, /brand/farcon-logo-128.png 2x"
              alt="Farcon Wealth"
              width={135}
              height={64}
              loading="lazy"
              decoding="async"
            />
          </picture>
          <small style={{ color: sub }}>
            AMFI REGISTERED MUTUAL FUND DISTRIBUTOR | ARN: {FARCON_CONFIG.arn}
          </small>
        </>
      ) : (
        <picture className="fw-lockup-media">
          <source type="image/webp" srcSet="/brand/farcon-logo-48.webp 1x, /brand/farcon-logo-96.webp 2x, /brand/farcon-logo-144.webp 3x" />
          <img
            className="fw-lockup-logo"
            src="/brand/farcon-logo-48.png"
            srcSet="/brand/farcon-logo-48.png 1x, /brand/farcon-logo-96.png 2x, /brand/farcon-logo-144.png 3x"
            alt="Farcon Wealth"
            width={101}
            height={48}
            loading="eager"
            decoding="sync"
          />
        </picture>
      )}
    </button>
  );
};
