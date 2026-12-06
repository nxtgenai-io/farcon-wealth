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
      <span className="fw-brand">
        <picture className="fw-lockup-media">
          <source
            type="image/webp"
            srcSet="/brand/farcon-lockup-1x.webp 1x, /brand/farcon-lockup-2x.webp 2x, /brand/farcon-lockup-3x.webp 3x"
          />
          <img
            className="fw-lockup-logo"
            src="/brand/farcon-lockup-1x.png"
            srcSet="/brand/farcon-lockup-1x.png 1x, /brand/farcon-lockup-2x.png 2x, /brand/farcon-lockup-3x.png 3x"
            alt=""
            width={138}
            height={64}
            loading={isFooter ? 'lazy' : 'eager'}
            decoding={isFooter ? 'async' : 'sync'}
          />
        </picture>
      </span>
      {isFooter && (
        <small style={{ color: sub }}>
          AMFI REGISTERED MUTUAL FUND DISTRIBUTOR | ARN: {FARCON_CONFIG.arn}
        </small>
      )}
    </button>
  );
};
