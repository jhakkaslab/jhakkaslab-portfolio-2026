import { Link } from 'react-router-dom';
import { siteConfig } from '../config/siteConfig';
import { JhakkuMascot } from './JhakkuMascot';

interface PrimaryCTAProps {
  className?: string;
}

export function PrimaryCTA({ className = '' }: PrimaryCTAProps) {
  return (
    <Link
      to="/enquiry"
      className={`group relative inline-flex w-full max-w-[336px] items-center justify-center gap-2.5 rounded-full bg-[#a7dc4a] py-2 pl-2 pr-4 text-[0.8rem] font-extrabold tracking-[-0.01em] text-[#111114] shadow-[0_8px_22px_-8px_rgba(126,184,36,0.7),inset_0_1px_0_rgba(255,255,255,0.5)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#b5e65d] hover:shadow-[0_12px_26px_-8px_rgba(126,184,36,0.82)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111114] focus-visible:ring-offset-2 focus-visible:ring-offset-white active:translate-y-0 active:scale-[0.985] min-[375px]:gap-3 min-[375px]:pr-5 min-[375px]:text-[0.88rem] sm:text-[0.95rem] ${className}`}
    >
      <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white p-0.5 shadow-sm ring-2 ring-[#223110]/15 transition-transform duration-200 group-hover:scale-105 group-hover:-rotate-3 min-[375px]:h-11 min-[375px]:w-11 sm:h-12 sm:w-12">
        <JhakkuMascot size="avatar" />
      </span>
      <span className="text-center leading-tight">{siteConfig.landingCTA}</span>
    </Link>
  );
}
