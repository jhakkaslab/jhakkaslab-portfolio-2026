import { siteConfig } from '../config/siteConfig';
import { isValidHttpUrl } from '../utils/validation';

interface WebsiteButtonProps {
  className?: string;
}

export function WebsiteButton({ className = '' }: WebsiteButtonProps) {
  const hasUrl = isValidHttpUrl(siteConfig.websiteUrl);

  const buttonClasses = `group relative inline-flex w-full max-w-[296px] items-center justify-center gap-2.5 rounded-full bg-[#f7b00d] py-2 pl-2 pr-5 text-[0.94rem] font-extrabold tracking-[-0.01em] text-[#111114] shadow-[0_6px_18px_-6px_rgba(247,176,13,0.65),inset_0_1px_0_rgba(255,255,255,0.45)] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111114] focus-visible:ring-offset-2 focus-visible:ring-offset-white min-[375px]:gap-3 min-[375px]:pr-6 min-[375px]:text-[1.02rem] sm:text-[1.05rem] ${
    hasUrl
      ? 'cursor-pointer hover:-translate-y-0.5 hover:bg-[#ffbc1f] hover:shadow-[0_10px_22px_-6px_rgba(247,176,13,0.75)] active:translate-y-0 active:scale-[0.985]'
      : 'cursor-not-allowed opacity-65'
  } ${className}`;

  const content = (
    <>
      <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-black shadow-sm ring-2 ring-black/10 transition-transform duration-200 group-hover:scale-105 min-[375px]:h-11 min-[375px]:w-11">
        <img
          src={siteConfig.assets.monogram}
          alt=""
          aria-hidden="true"
          className="h-full w-full object-cover"
        />
      </span>
      <span className="whitespace-nowrap">{siteConfig.visitWebsiteLabel}</span>
    </>
  );

  if (!hasUrl) {
    return (
      <span
        role="button"
        aria-disabled="true"
        title="Website URL is not configured yet"
        className={buttonClasses}
      >
        {content}
      </span>
    );
  }

  return (
    <a
      href={siteConfig.websiteUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${siteConfig.visitWebsiteLabel} (opens in a new tab)`}
      className={buttonClasses}
    >
      {content}
    </a>
  );
}
