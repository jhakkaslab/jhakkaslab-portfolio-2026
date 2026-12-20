import { siteConfig } from '../config/siteConfig';
import { defaultEnquiryFormData, type EnquiryFormData } from '../types/enquiry';
import {
  computePhoneFields,
  getCountryByIso2,
  getDefaultCountry,
  isSupportedCountryIso2,
} from './phone';

const STORAGE_KEY = 'jhakkas_labs_enquiry_draft_v1';

interface LegacyDraftFields {
  countryCode?: string;
  phoneNumber?: string;
}

export function loadEnquiryDraft(): EnquiryFormData {
  if (typeof window === 'undefined') {
    return { ...defaultEnquiryFormData };
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...defaultEnquiryFormData };

    const parsed = JSON.parse(raw) as (Partial<EnquiryFormData> & LegacyDraftFields) | null;
    if (!parsed || typeof parsed !== 'object') {
      return { ...defaultEnquiryFormData };
    }

    const allowedDivisions = new Set(siteConfig.serviceDivisions);
    const savedDivisions = Array.isArray(parsed.serviceDivisions)
      ? parsed.serviceDivisions.filter(
          (item): item is string => typeof item === 'string' && allowedDivisions.has(item),
        )
      : [];

    const fallbackCountry = getDefaultCountry();
    const resolvedCountry = isSupportedCountryIso2(parsed.countryIso2)
      ? getCountryByIso2(parsed.countryIso2)
      : fallbackCountry;

    const rawNational =
      typeof parsed.nationalPhoneNumber === 'string'
        ? parsed.nationalPhoneNumber
        : typeof parsed.phoneNumber === 'string'
          ? parsed.phoneNumber
          : '';

    const { nationalPhoneNumber, phoneE164 } = computePhoneFields(
      rawNational,
      resolvedCountry,
    );

    return {
      fullName: typeof parsed.fullName === 'string' ? parsed.fullName : '',
      businessName: typeof parsed.businessName === 'string' ? parsed.businessName : '',
      email: typeof parsed.email === 'string' ? parsed.email : '',
      countryName: resolvedCountry.name,
      countryIso2: resolvedCountry.iso2,
      countryCallingCode: resolvedCountry.callingCode,
      nationalPhoneNumber,
      phoneE164,
      serviceDivisions: savedDivisions,
      projectDescription:
        typeof parsed.projectDescription === 'string' ? parsed.projectDescription : '',
      budget: typeof parsed.budget === 'string' ? parsed.budget : '',
      timeline:
        typeof parsed.timeline === 'string' && parsed.timeline.trim().length > 0
          ? parsed.timeline
          : defaultEnquiryFormData.timeline,
    };
  } catch {
    return { ...defaultEnquiryFormData };
  }
}

export function saveEnquiryDraft(data: EnquiryFormData): void {
  if (typeof window === 'undefined') return;

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota or privacy-mode errors silently
  }
}

export function clearEnquiryDraft(): void {
  if (typeof window === 'undefined') return;

  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage errors silently
  }
}

export function hasSavedDraftContent(data: EnquiryFormData): boolean {
  return Boolean(
    data.fullName.trim() ||
      data.businessName.trim() ||
      data.email.trim() ||
      data.nationalPhoneNumber.trim() ||
      data.projectDescription.trim() ||
      data.budget.trim() ||
      data.serviceDivisions.length > 0 ||
      data.timeline !== defaultEnquiryFormData.timeline ||
      data.countryIso2 !== defaultEnquiryFormData.countryIso2,
  );
}
