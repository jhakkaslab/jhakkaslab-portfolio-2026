import { siteConfig } from '../config/siteConfig';
import type { EnquiryFormData } from '../types/enquiry';
import { computePhoneFields, getCountryByIso2 } from './phone';

function formatPhoneValue(data: EnquiryFormData): string {
  if (!data.nationalPhoneNumber.trim()) {
    return 'Not provided';
  }

  if (data.phoneE164.trim()) {
    return data.phoneE164.trim();
  }

  const country = getCountryByIso2(data.countryIso2);
  const { phoneE164 } = computePhoneFields(data.nationalPhoneNumber, country);
  return phoneE164 || 'Not provided';
}

export function formatWhatsAppMessage(data: EnquiryFormData): string {
  const fullName = data.fullName.trim();
  const businessName = data.businessName.trim() || 'Not provided';
  const email = data.email.trim();
  const phone = formatPhoneValue(data);
  const selectedDivisions = data.serviceDivisions
    .map((item) => item.trim())
    .filter(Boolean);
  const serviceDivision =
    selectedDivisions.length > 0
      ? selectedDivisions.join(', ')
      : siteConfig.defaultServiceDivision;
  const projectDescription = data.projectDescription.trim();
  const budget = data.budget.trim() || 'Not provided';
  const timeline =
    data.timeline.trim() && data.timeline !== siteConfig.timelinePlaceholder
      ? data.timeline.trim()
      : 'Not provided';

  return [
    `Hello ${siteConfig.brandName}! 👋`,
    '',
    'I would like to discuss a project with your team.',
    '',
    'PROJECT ENQUIRY DETAILS',
    '',
    `Full Name: ${fullName}`,
    '',
    `Business / Organisation: ${businessName}`,
    '',
    `Work Email: ${email}`,
    '',
    `Phone / WhatsApp: ${phone}`,
    '',
    `Interested Service Division: ${serviceDivision}`,
    '',
    'Project Description & Requirements:',
    projectDescription,
    '',
    `Estimated Budget: ${budget}`,
    '',
    `Target Timeline: ${timeline}`,
    '',
    'Looking forward to discussing this opportunity with your team.',
    '',
    'Thank you!',
    fullName,
  ].join('\n');
}

export function sanitizeWhatsAppNumber(rawNumber: string): string {
  return rawNumber.replace(/\D/g, '');
}

export function buildWhatsAppEnquiryUrl(data: EnquiryFormData): string | null {
  const number = sanitizeWhatsAppNumber(siteConfig.whatsappBusinessNumber);
  if (!number) return null;

  const message = formatWhatsAppMessage(data);
  const encodedMessage = encodeURIComponent(message);
  return `https://wa.me/${number}?text=${encodedMessage}`;
}
