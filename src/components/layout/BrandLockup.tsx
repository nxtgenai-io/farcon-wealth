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
          {isFooter ? (
            <source type="image/webp" srcSet="/brand/farcon-stagmark-64.webp 1x, /brand/farcon-stagmark-128.webp 2x" />
          ) : (
            <source type="image/webp" srcSet="/brand/farcon-stagmark-48.webp 1x, /brand/farcon-stagmark-96.webp 2x, /brand/farcon-stagmark-144.webp 3x" />
          )}
          <img
            className="fw-lockup-stagmark"
            src={isFooter ? '/brand/farcon-stagmark-64.png' : '/brand/farcon-stagmark-48.png'}
            srcSet={isFooter
              ? '/brand/farcon-stagmark-64.png 1x, /brand/farcon-stagmark-128.png 2x'
              : '/brand/farcon-stagmark-48.png 1x, /brand/farcon-stagmark-96.png 2x, /brand/farcon-stagmark-144.png 3x'}
            alt=""
            width={isFooter ? 71 : 53}
            height={isFooter ? 64 : 48}
            loading={isFooter ? 'lazy' : 'eager'}
            decoding={isFooter ? 'async' : 'sync'}
          />
        </picture>
        <span className="fw-wordmark" aria-hidden="true">
          <span className="fw-wordmark-name">FARCON</span>
          <span className="fw-wordmark-rule" />
          <span className="fw-wordmark-sub">WEALTH</span>
        </span>
      </span>
      {isFooter && (
        <small style={{ color: sub }}>
          AMFI REGISTERED MUTUAL FUND DISTRIBUTOR | ARN: {FARCON_CONFIG.arn}
        </small>
      )}
    </button>
  );
};
