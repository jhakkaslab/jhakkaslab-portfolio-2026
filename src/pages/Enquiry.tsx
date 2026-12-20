import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { EnquiryForm } from '../components/EnquiryForm';
import { siteConfig } from '../config/siteConfig';

export function Enquiry() {
  return (
    <main className="enquiry-backdrop min-h-screen min-h-[100dvh] w-full px-3.5 py-5 text-white min-[375px]:px-4 min-[375px]:py-7 sm:px-6 sm:py-12">
      <div className="mx-auto flex w-full max-w-[720px] flex-col gap-5 sm:gap-7">
        {/* Minimal Brand Header & Back Navigation */}
        <header className="animate-enter flex flex-wrap items-center justify-between gap-2.5 sm:gap-4">
          <Link
            to="/"
            className="group inline-flex items-center gap-1.5 rounded-full border border-[#29292d] bg-[#101012] px-3 py-1.5 text-[0.75rem] font-semibold text-[#d4d4dc] transition-all duration-200 hover:border-[#f7b00d]/60 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f7b00d] min-[375px]:gap-2 min-[375px]:px-3.5 min-[375px]:py-2 min-[375px]:text-[0.8rem]"
          >
            <ArrowLeft
              className="h-3.5 w-3.5 text-[#f7b00d] transition-transform duration-200 group-hover:-translate-x-0.5 min-[375px]:h-4 min-[375px]:w-4"
              aria-hidden="true"
            />
            <span>Back to home</span>
          </Link>

          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-full pr-0.5 transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f7b00d] min-[375px]:gap-2.5 min-[375px]:pr-1"
            aria-label={`${siteConfig.brandName} home`}
          >
            <img
              src={siteConfig.assets.monogram}
              alt=""
              aria-hidden="true"
              className="h-7 w-7 rounded-full border border-[#29292d] object-cover min-[375px]:h-8 min-[375px]:w-8"
            />
            <span className="text-[0.7rem] font-extrabold uppercase tracking-[0.11em] text-white min-[375px]:text-[0.78rem] min-[375px]:tracking-[0.14em]">
              {siteConfig.brandName}
            </span>
          </Link>
        </header>

        {/* Page Intro */}
        <div className="animate-enter animate-enter-delay-1 flex flex-col gap-1.5 text-center sm:gap-2 sm:text-left">
          <h1 className="text-[1.42rem] font-extrabold tracking-[-0.025em] text-white min-[375px]:text-[1.6rem] sm:text-[2rem]">
            Start a Project Enquiry
          </h1>
          <p className="text-[0.86rem] leading-relaxed text-[#a7a7ae] min-[375px]:text-[0.9rem] sm:text-[0.96rem]">
            Share your idea and requirements below. We&apos;ll format everything neatly so
            you can send it directly to {siteConfig.brandName} on WhatsApp.
          </p>
        </div>

        {/* Main Dark Enquiry Form Card */}
        <div className="animate-enter animate-enter-delay-2">
          <EnquiryForm />
        </div>
      </div>
    </main>
  );
}
