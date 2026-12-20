import type { EnquiryFormData } from '../types/enquiry';
import { validateInternationalPhone } from './phone';

export type EnquiryFormErrors = Partial<Record<keyof EnquiryFormData, string>>;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateEnquiryForm(data: EnquiryFormData): EnquiryFormErrors {
  const errors: EnquiryFormErrors = {};

  if (!data.fullName.trim()) {
    errors.fullName = 'Please enter your full name.';
  } else if (data.fullName.trim().length < 2) {
    errors.fullName = 'Full name must be at least 2 characters.';
  }

  const trimmedEmail = data.email.trim();
  if (!trimmedEmail) {
    errors.email = 'Please enter your work email address.';
  } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
    errors.email = 'Please enter a valid email address (e.g. alex@company.com).';
  }

  const phoneError = validateInternationalPhone(
    data.nationalPhoneNumber,
    data.countryIso2,
  );
  if (phoneError) {
    errors.nationalPhoneNumber = phoneError;
  }

  if (!data.projectDescription.trim()) {
    errors.projectDescription = 'Please share a brief description of your project.';
  } else if (data.projectDescription.trim().length < 10) {
    errors.projectDescription =
      'Please include at least 10 characters so we can understand your requirements.';
  }

  return errors;
}

export function isValidHttpUrl(url: string): boolean {
  if (!url || !url.trim()) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}
