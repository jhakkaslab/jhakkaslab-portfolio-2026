import type { CountryCode } from 'libphonenumber-js';
import { siteConfig } from '../config/siteConfig';

export interface EnquiryFormData {
  fullName: string;
  businessName: string;
  email: string;
  countryName: string;
  countryIso2: CountryCode;
  countryCallingCode: string;
  nationalPhoneNumber: string;
  phoneE164: string;
  serviceDivisions: string[];
  projectDescription: string;
  budget: string;
  timeline: string;
}

export const defaultEnquiryFormData: EnquiryFormData = {
  fullName: '',
  businessName: '',
  email: '',
  countryName: 'India',
  countryIso2: (siteConfig.defaultCountry || 'IN') as CountryCode,
  countryCallingCode: siteConfig.defaultCountryCode,
  nationalPhoneNumber: '',
  phoneE164: '',
  serviceDivisions: [],
  projectDescription: '',
  budget: '',
  timeline: siteConfig.timelinePlaceholder,
};
