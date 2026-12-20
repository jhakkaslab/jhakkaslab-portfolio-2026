import type { ComponentType, SVGProps } from 'react';
import { siteConfig, type SocialLinksConfig } from '../config/siteConfig';
import { isValidHttpUrl } from '../utils/validation';
import {
  FacebookIcon,
  InstagramIcon,
  LinkedInIcon,
  ThreadsIcon,
  WhatsAppIcon,
  YouTubeIcon,
} from './SocialIcons';

interface SocialItem {
  key: keyof SocialLinksConfig;
  label: string;
  Icon: ComponentType<SVGProps<SVGSVGElement>>;
  glowColor: string;
}

const SOCIAL_ITEMS: SocialItem[] = [
  {
    key: 'instagram',
    label: 'Instagram',
    Icon: InstagramIcon,
    glowColor: 'rgba(214, 36, 159, 0.35)',
  },
  {
    key: 'facebook',
    label: 'Facebook',
    Icon: FacebookIcon,
    glowColor: 'rgba(24, 119, 242, 0.35)',
  },
  {
    key: 'whatsapp',
    label: 'WhatsApp',
    Icon: WhatsAppIcon,
    glowColor: 'rgba(37, 211, 102, 0.38)',
  },
  {
    key: 'linkedin',
    label: 'LinkedIn',
    Icon: LinkedInIcon,
    glowColor: 'rgba(10, 102, 194, 0.35)',
  },
  {
    key: 'youtube',
    label: 'YouTube',
    Icon: YouTubeIcon,
    glowColor: 'rgba(255, 0, 0, 0.32)',
  },
  {
    key: 'threads',
    label: 'Threads',
    Icon: ThreadsIcon,
    glowColor: 'rgba(247, 176, 13, 0.42)',
  },
];

export function SocialLinks() {
  return (
    <nav aria-label="JHAKKAS LABS social media links" className="w-full max-w-[300px]">
      <ul className="grid grid-cols-3 place-items-center gap-x-5 gap-y-5 min-[375px]:gap-x-6 min-[375px]:gap-y-6 sm:gap-x-8 sm:gap-y-7">
        {SOCIAL_ITEMS.map(({ key, label, Icon }) => {
          const url = siteConfig.socialLinks[key];
          const isConfigured = isValidHttpUrl(url);

          return (
            <li key={key} className="flex items-center justify-center">
              {isConfigured ? (
                <a
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Follow ${siteConfig.brandName} on ${label} (opens in a new tab)`}
                  title={label}
                  className="group relative flex h-[58px] w-[58px] items-center justify-center rounded-full shadow-[0_8px_18px_-6px_rgba(17,17,20,0.28)] transition-all duration-200 hover:-translate-y-1 hover:scale-105 hover:shadow-[0_14px_24px_-8px_rgba(17,17,20,0.34)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f7b00d] focus-visible:ring-offset-4 focus-visible:ring-offset-white active:translate-y-0 active:scale-95 min-[375px]:h-16 min-[375px]:w-16 sm:h-[68px] sm:w-[68px]"
                >
                  <Icon className="h-full w-full" />
                </a>
              ) : (
                <span
                  role="img"
                  aria-label={`${label} (link not configured yet)`}
                  title={`${label} (link coming soon)`}
                  className="flex h-[58px] w-[58px] cursor-not-allowed items-center justify-center rounded-full opacity-40 grayscale min-[375px]:h-16 min-[375px]:w-16 sm:h-[68px] sm:w-[68px]"
                >
                  <Icon className="h-full w-full" />
                </span>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
