export interface SocialLinksConfig {
  instagram: string;
  facebook: string;
  whatsapp: string;
  linkedin: string;
  youtube: string;
  threads: string;
}

export interface SiteConfig {
  brandName: string;
  tagline: string;
  greeting: string;
  visitWebsiteLabel: string;
  landingCTA: string;
  enquiryButtonLabel: string;
  enquiryHelperText: string;
  websiteUrl: string;
  socialLinks: SocialLinksConfig;
  /**
   * International business WhatsApp number containing digits only (country code + number),
   * without '+', spaces, or hyphens. Used exclusively for enquiry form click-to-chat.
   */
  whatsappBusinessNumber: string;
  defaultCountry: string;
  defaultCountryCode: string;
  defaultServiceDivision: string;
  serviceDivisions: string[];
  timelinePlaceholder: string;
  timelineOptions: string[];
  assets: {
    logo: string;
    monogram: string;
    mascot: string;
  };
}

export const siteConfig: SiteConfig = {
  brandName: 'JHAKKAS LABS',

  tagline: 'Creative Minds. Smart Strategies. Real Results',

  greeting: "Hey!! I'm Jhakku, Let's connect...!",

  visitWebsiteLabel: 'Visit Our Website',

  landingCTA: "Let's Build something JHAKKAS",

  enquiryButtonLabel: 'SEND PROJECT ENQUIRY',

  enquiryHelperText:
    'Clicking will open WhatsApp with your pre-formatted enquiry. Your form inputs remain saved here.',

  websiteUrl: 'https://jl.jhakkaslab.workers.dev/',

  socialLinks: {
    instagram: 'https://www.instagram.com/jhakkaslab.in?hvrq=a3c1MzRvaGl6Nm4w',
    facebook: 'https://www.facebook.com/jhakkaslab.in/?rdid=lXnsfUcIRrQE0Hp6',
    whatsapp:
      'https://api.whatsapp.com/send/?phone=919827850842&text&type=phone_number&app_absent=0',
    linkedin: 'https://www.linkedin.com/company/jhakkas-lab/posts/',
    youtube: 'https://www.youtube.com/@jhakkaslab_in',
    threads: 'https://www.threads.com/@jhakkaslab.in',
  },

  whatsappBusinessNumber: '919827850842',

  defaultCountry: 'IN',

  defaultCountryCode: '+91',

  defaultServiceDivision: 'General Project Discussion / Cross-Division',

  serviceDivisions: [
    'Branding',
    'Logo Design',
    'Websites',
    'Social Media Design',
    'Digital Marketing',
    'SEO',
    'Print Design',
    'Billboards',
    'Custom Artwork',
    'General Project Discussion / Cross-Division',
  ],

  timelinePlaceholder: 'Select expected timeline',

  timelineOptions: [
    'Select expected timeline',
    'ASAP / Urgent',
    '2–4 Weeks',
    '1–2 Months',
    '3+ Months',
    'Flexible / Exploring',
  ],

  assets: {
    logo: '/assets/jhakkas-logo.png',
    monogram: '/assets/jl-monogram.png',
    mascot: '/assets/jhakku-mascot.png',
  },
};
