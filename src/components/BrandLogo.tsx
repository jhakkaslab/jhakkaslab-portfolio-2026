import { siteConfig } from '../config/siteConfig';

interface BrandLogoProps {
  className?: string;
}

export function BrandLogo({ className = '' }: BrandLogoProps) {
  return (
    <div className={`flex w-full justify-center ${className}`}>
      <img
        src={siteConfig.assets.logo}
        alt={`${siteConfig.brandName} official logo`}
        className="h-auto w-full max-w-[260px] select-none object-contain min-[375px]:max-w-[300px] sm:max-w-[325px]"
        decoding="async"
        fetchPriority="high"
      />
    </div>
  );
}
