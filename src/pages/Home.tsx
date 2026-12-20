import { BrandLogo } from '../components/BrandLogo';
import { JhakkuMascot } from '../components/JhakkuMascot';
import { PrimaryCTA } from '../components/PrimaryCTA';
import { SocialLinks } from '../components/SocialLinks';
import { WebsiteButton } from '../components/WebsiteButton';
import { siteConfig } from '../config/siteConfig';

export function Home() {
  return (
    <main className="landing-backdrop flex min-h-screen min-h-[100dvh] w-full flex-col items-center justify-center px-0 py-0 sm:px-6 sm:py-10">
      <section
        aria-label={`${siteConfig.brandName} digital portfolio card`}
        className="animate-fade-in flex min-h-screen min-h-[100dvh] w-full flex-col items-center justify-between bg-white px-4 pb-7 pt-6 min-[375px]:px-5 min-[375px]:pb-8 min-[375px]:pt-8 sm:min-h-0 sm:max-w-[440px] sm:rounded-[28px] sm:border sm:border-black/[0.06] sm:px-8 sm:pb-11 sm:pt-10 sm:shadow-[0_28px_70px_-24px_rgba(17,17,20,0.18),0_4px_16px_-4px_rgba(17,17,20,0.06)]"
      >
        <div className="flex w-full flex-col items-center">
          {/* A. Brand Logo */}
          <header className="flex w-full flex-col items-center">
            <h1 className="sr-only">
              {siteConfig.brandName} — {siteConfig.tagline}
            </h1>
            <div className="animate-enter w-full">
              <BrandLogo />
            </div>

            {/* B. Brand Tagline */}
            <p className="animate-enter animate-enter-delay-1 mt-2.5 text-center text-[0.78rem] font-semibold tracking-[0.005em] text-[#222228] min-[375px]:mt-3 min-[375px]:text-[0.82rem] sm:text-[0.88rem]">
              {siteConfig.tagline}
            </p>
          </header>

          {/* C. Jhakku Mascot */}
          <div className="animate-enter animate-enter-delay-2 mt-4 min-[375px]:mt-5 sm:mt-7">
            <JhakkuMascot size="hero" />
          </div>

          {/* D. Greeting */}
          <p className="animate-enter animate-enter-delay-2 mt-2 text-center text-[0.94rem] font-semibold tracking-[-0.01em] text-[#1f1f24] min-[375px]:mt-3 min-[375px]:text-[0.98rem] sm:text-[1.03rem]">
            {siteConfig.greeting}
          </p>

          {/* E. Visit Our Website Button */}
          <div className="animate-enter animate-enter-delay-3 mt-3.5 flex w-full justify-center min-[375px]:mt-4">
            <WebsiteButton />
          </div>

          {/* F. Social Media Grid (2 rows × 3 columns on desktop and mobile) */}
          <div className="animate-enter animate-enter-delay-4 mt-6 flex w-full justify-center min-[375px]:mt-8 sm:mt-10">
            <SocialLinks />
          </div>
        </div>

        {/* G. Primary Conversion CTA */}
        <div className="animate-enter animate-enter-delay-5 mt-7 flex w-full justify-center min-[375px]:mt-9 sm:mt-11">
          <PrimaryCTA />
        </div>
      </section>

      <footer className="hidden py-5 text-center text-[0.74rem] font-medium tracking-[0.02em] text-[#6b6b73] sm:block">
        © {new Date().getFullYear()} {siteConfig.brandName}
      </footer>
    </main>
  );
}
