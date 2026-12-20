import { useEffect, useState, type FormEvent } from 'react';
import { Check, ChevronDown, ExternalLink, RotateCcw, AlertCircle } from 'lucide-react';
import { siteConfig } from '../config/siteConfig';
import { defaultEnquiryFormData, type EnquiryFormData } from '../types/enquiry';
import {
  clearEnquiryDraft,
  hasSavedDraftContent,
  loadEnquiryDraft,
  saveEnquiryDraft,
} from '../utils/formStorage';
import { validateEnquiryForm, type EnquiryFormErrors } from '../utils/validation';
import { buildWhatsAppEnquiryUrl } from '../utils/whatsapp';
import { InternationalPhoneInput, type InternationalPhoneChangePayload } from './InternationalPhoneInput';
import { FormField } from './FormField';
import { WhatsAppGlyph } from './SocialIcons';

export function EnquiryForm() {
  const [formData, setFormData] = useState<EnquiryFormData>(() => loadEnquiryDraft());
  const [errors, setErrors] = useState<EnquiryFormErrors>({});
  const [hasSubmittedAttempt, setHasSubmittedAttempt] = useState(false);
  const [whatsAppUrl, setWhatsAppUrl] = useState<string | null>(null);
  const [launchError, setLaunchError] = useState<string | null>(null);
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [clearedNotice, setClearedNotice] = useState(false);

  // Persist every change automatically so inputs survive refresh, tab close, or WhatsApp launch
  useEffect(() => {
    saveEnquiryDraft(formData);
  }, [formData]);

  const draftHasContent = hasSavedDraftContent(formData);

  const updateField = <K extends keyof EnquiryFormData>(
    field: K,
    value: EnquiryFormData[K],
  ) => {
    setFormData((prev) => {
      const next = { ...prev, [field]: value };
      if (hasSubmittedAttempt) {
        setErrors(validateEnquiryForm(next));
      } else if (errors[field]) {
        setErrors((prevErrors) => {
          const updated = { ...prevErrors };
          delete updated[field];
          return updated;
        });
      }
      return next;
    });
    setLaunchError(null);
    setClearedNotice(false);
    setShowClearConfirm(false);
  };

  const handlePhoneUpdate = (payload: InternationalPhoneChangePayload) => {
    setFormData((prev) => {
      const next: EnquiryFormData = {
        ...prev,
        countryName: payload.countryName,
        countryIso2: payload.countryIso2,
        countryCallingCode: payload.countryCallingCode,
        nationalPhoneNumber: payload.nationalPhoneNumber,
        phoneE164: payload.phoneE164,
      };
      if (hasSubmittedAttempt) {
        setErrors(validateEnquiryForm(next));
      } else if (errors.nationalPhoneNumber) {
        setErrors((prevErrors) => {
          const updated = { ...prevErrors };
          delete updated.nationalPhoneNumber;
          return updated;
        });
      }
      return next;
    });
    setLaunchError(null);
    setClearedNotice(false);
    setShowClearConfirm(false);
  };

  const toggleServiceDivision = (division: string) => {
    setFormData((prev) => {
      const exists = prev.serviceDivisions.includes(division);
      const nextDivisions = exists
        ? prev.serviceDivisions.filter((item) => item !== division)
        : [...prev.serviceDivisions, division];
      return { ...prev, serviceDivisions: nextDivisions };
    });
    setLaunchError(null);
    setClearedNotice(false);
    setShowClearConfirm(false);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setHasSubmittedAttempt(true);
    setClearedNotice(false);
    setLaunchError(null);

    const validationErrors = validateEnquiryForm(formData);
    setErrors(validationErrors);

    const firstErrorKey = Object.keys(validationErrors)[0] as
      | keyof EnquiryFormData
      | undefined;

    if (firstErrorKey) {
      setWhatsAppUrl(null);
      const targetEl = document.getElementById(
        firstErrorKey === 'nationalPhoneNumber' ? 'phoneNumber' : firstErrorKey,
      );
      targetEl?.focus();
      return;
    }

    const url = buildWhatsAppEnquiryUrl(formData);
    if (!url) {
      setLaunchError(
        'The business WhatsApp number is not configured yet. Please update whatsappBusinessNumber in src/config/siteConfig.ts.',
      );
      return;
    }

    setWhatsAppUrl(url);
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handleClearDraft = () => {
    clearEnquiryDraft();
    setFormData({ ...defaultEnquiryFormData });
    setErrors({});
    setHasSubmittedAttempt(false);
    setWhatsAppUrl(null);
    setLaunchError(null);
    setShowClearConfirm(false);
    setClearedNotice(true);
  };

  return (
    <div className="w-full rounded-[16px] border border-[#29292d] bg-[#101012] p-4 shadow-[0_24px_80px_-20px_rgba(0,0,0,0.85)] min-[375px]:p-5 sm:rounded-[20px] sm:p-8 md:p-10">
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-6">
        {/* Row 1: Full Name + Business or Organisation */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6">
          <FormField id="fullName" label="Full Name" required error={errors.fullName}>
            <input
              id="fullName"
              name="fullName"
              type="text"
              autoComplete="name"
              required
              placeholder="your full name"
              value={formData.fullName}
              onChange={(event) => updateField('fullName', event.target.value)}
              aria-invalid={Boolean(errors.fullName)}
              aria-describedby={errors.fullName ? 'fullName-error' : undefined}
              className="enquiry-input"
            />
          </FormField>

          <FormField
            id="businessName"
            label="Business or Organisation"
            error={errors.businessName}
          >
            <input
              id="businessName"
              name="businessName"
              type="text"
              autoComplete="organization"
              placeholder="e.g. Acme Technologies"
              value={formData.businessName}
              onChange={(event) => updateField('businessName', event.target.value)}
              className="enquiry-input"
            />
          </FormField>
        </div>

        {/* Row 2: Work Email + Phone / WhatsApp Number */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6">
          <FormField id="email" label="Work Email" required error={errors.email}>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              placeholder="alex@company.com"
              value={formData.email}
              onChange={(event) => updateField('email', event.target.value)}
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? 'email-error' : undefined}
              className="enquiry-input"
            />
          </FormField>

          <FormField
            id="phoneNumber"
            label="Phone / WhatsApp Number"
            error={errors.nationalPhoneNumber}
          >
            <InternationalPhoneInput
              id="phoneNumber"
              countryIso2={formData.countryIso2}
              nationalPhoneNumber={formData.nationalPhoneNumber}
              invalid={Boolean(errors.nationalPhoneNumber)}
              describedBy={
                errors.nationalPhoneNumber ? 'phoneNumber-error' : undefined
              }
              onChange={handlePhoneUpdate}
            />
          </FormField>
        </div>

        {/* Row 3: Primary Service Divisions Interested In (Multi-select) */}
        <fieldset className="flex flex-col gap-2.5 border-0 p-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <legend className="text-[0.72rem] font-bold uppercase tracking-[0.09em] text-white sm:text-[0.75rem]">
              Primary Service Division Interested In
            </legend>
            <span className="text-[0.72rem] font-medium text-[#a7a7ae]">
              {formData.serviceDivisions.length > 0
                ? `${formData.serviceDivisions.length} selected`
                : 'Select one or more'}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-2.5 min-[420px]:grid-cols-2 sm:grid-cols-3">
            {siteConfig.serviceDivisions.map((division, index) => {
              const isSelected = formData.serviceDivisions.includes(division);
              const isLastWideOption =
                division === siteConfig.defaultServiceDivision;
              const checkboxId = `service-division-${index}`;

              return (
                <label
                  key={division}
                  htmlFor={checkboxId}
                  className={`group relative flex min-h-[44px] cursor-pointer items-center gap-2.5 rounded-[10px] border px-3 py-2.5 text-[0.82rem] font-medium leading-snug transition-all duration-150 focus-within:ring-2 focus-within:ring-[#f7b00d]/60 ${
                    isLastWideOption ? 'min-[420px]:col-span-2 sm:col-span-3' : ''
                  } ${
                    isSelected
                      ? 'border-[#f7b00d] bg-[#f7b00d]/[0.1] text-white shadow-[0_0_0_1px_rgba(247,176,13,0.2)]'
                      : 'border-[#29292d] bg-[#09090b] text-[#d4d4dc] hover:border-[#42424a] hover:text-white'
                  }`}
                >
                  <input
                    id={checkboxId}
                    type="checkbox"
                    checked={isSelected}
                    onChange={() => toggleServiceDivision(division)}
                    className="sr-only"
                  />
                  <span
                    aria-hidden="true"
                    className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-[4px] border transition-colors ${
                      isSelected
                        ? 'border-[#f7b00d] bg-[#f7b00d] text-[#09090b]'
                        : 'border-[#4a4a54] bg-transparent group-hover:border-[#6e6e7a]'
                    }`}
                  >
                    {isSelected && <Check className="h-3 w-3 stroke-[3]" />}
                  </span>
                  <span className="select-none">{division}</span>
                </label>
              );
            })}
          </div>
        </fieldset>

        {/* Row 4: Project Description & Requirements */}
        <FormField
          id="projectDescription"
          label="Project Description & Requirements"
          required
          error={errors.projectDescription}
        >
          <textarea
            id="projectDescription"
            name="projectDescription"
            required
            rows={5}
            placeholder="Tell us about the idea, current bottlenecks, desired timeline, or key technical expectations..."
            value={formData.projectDescription}
            onChange={(event) => updateField('projectDescription', event.target.value)}
            aria-invalid={Boolean(errors.projectDescription)}
            aria-describedby={
              errors.projectDescription ? 'projectDescription-error' : undefined
            }
            className="enquiry-input min-h-[144px] resize-y"
          />
        </FormField>

        {/* Row 5: Estimated Budget + Target Timeline */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6">
          <FormField id="budget" label="Estimated Budget (Optional)" error={errors.budget}>
            <input
              id="budget"
              name="budget"
              type="text"
              placeholder="In rupees"
              value={formData.budget}
              onChange={(event) => updateField('budget', event.target.value)}
              className="enquiry-input"
            />
          </FormField>

          <FormField
            id="timeline"
            label="Target Timeline (Optional)"
            error={errors.timeline}
          >
            <div className="relative">
              <select
                id="timeline"
                name="timeline"
                value={formData.timeline}
                onChange={(event) => updateField('timeline', event.target.value)}
                className="enquiry-input enquiry-select"
              >
                {siteConfig.timelineOptions.map((option) => (
                  <option
                    key={option}
                    value={option}
                    className="bg-[#09090b] text-white"
                  >
                    {option}
                  </option>
                ))}
              </select>
              <ChevronDown
                className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#a7a7ae]"
                aria-hidden="true"
              />
            </div>
          </FormField>
        </div>

        {/* Submit Error Notice (only if business WA number missing) */}
        {launchError && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-red-500/40 bg-red-500/10 p-3.5 text-sm text-red-200"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
            <span>{launchError}</span>
          </div>
        )}

        {/* Submit Button + Supporting Text */}
        <div className="mt-1 flex flex-col items-center gap-3.5">
          <button
            type="submit"
            className="group inline-flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#f7b00d] px-4 py-3.5 text-[0.8rem] font-extrabold uppercase tracking-[0.04em] text-[#09090b] shadow-[0_10px_28px_-10px_rgba(247,176,13,0.65)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#ffbe26] hover:shadow-[0_14px_32px_-10px_rgba(247,176,13,0.78)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f7b00d] focus-visible:ring-offset-2 focus-visible:ring-offset-[#101012] active:translate-y-0 active:scale-[0.99] min-[375px]:gap-2.5 min-[375px]:px-6 min-[375px]:text-[0.88rem] min-[375px]:tracking-[0.06em] sm:text-[0.95rem]"
          >
            <WhatsAppGlyph className="h-5 w-5 shrink-0 transition-transform duration-200 group-hover:scale-110" />
            <span>{siteConfig.enquiryButtonLabel}</span>
          </button>

          <p className="max-w-[520px] text-center text-[0.8rem] leading-relaxed text-[#a7a7ae]">
            {siteConfig.enquiryHelperText}
          </p>

          {/* Honest Click-to-Chat handoff panel (never claims automatic delivery) */}
          {whatsAppUrl && (
            <div
              role="status"
              aria-live="polite"
              className="mt-1 flex w-full flex-col gap-2 rounded-xl border border-[#f7b00d]/35 bg-[#f7b00d]/[0.07] px-4 py-3 text-center text-[0.82rem] text-[#f4f4f6] sm:text-left"
            >
              <p className="leading-relaxed">
                WhatsApp was opened with your pre-formatted enquiry. Please review the
                message and tap <strong className="text-[#f7b00d]">Send</strong> inside
                WhatsApp to deliver it to {siteConfig.brandName}. Your form inputs are
                still saved here.
              </p>
              <a
                href={whatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 self-center text-[0.8rem] font-semibold text-[#f7b00d] underline decoration-[#f7b00d]/50 underline-offset-4 transition-colors hover:text-[#ffca4d] sm:self-start"
              >
                <span>Open WhatsApp again if it didn&apos;t launch</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          )}

          {/* Discreet Clear Saved Form Control */}
          <div className="flex min-h-[28px] w-full items-center justify-center border-t border-[#202024] pt-4">
            {clearedNotice ? (
              <p role="status" className="text-[0.76rem] text-[#a7a7ae]">
                Saved form data cleared.
              </p>
            ) : draftHasContent ? (
              showClearConfirm ? (
                <div className="flex flex-wrap items-center justify-center gap-3 text-[0.78rem]">
                  <span className="text-[#a7a7ae]">Clear your saved draft?</span>
                  <button
                    type="button"
                    onClick={handleClearDraft}
                    className="cursor-pointer font-semibold text-red-400 underline underline-offset-4 transition-colors hover:text-red-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
                  >
                    Yes, clear
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowClearConfirm(false)}
                    className="cursor-pointer text-[#a7a7ae] transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f7b00d]"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowClearConfirm(true)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2 py-1 text-[0.76rem] font-medium text-[#7e7e88] transition-colors hover:text-[#d4d4dc] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f7b00d]"
                >
                  <RotateCcw className="h-3 w-3" aria-hidden="true" />
                  <span>Clear saved form data</span>
                </button>
              )
            ) : (
              <span className="text-[0.74rem] text-[#6b6b74]">
                Inputs save automatically in this browser
              </span>
            )}
          </div>
        </div>
      </form>
    </div>
  );
}
