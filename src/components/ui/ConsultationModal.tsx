import React, { useEffect, useRef, useState } from 'react';
import { leadErrorLine, leadService } from '@/lib/api/leadService';
import { LeadContext } from '@/types';
import { planningContextService } from '@/lib/planningContext';
import { analytics } from '@/lib/analytics';
import { FARCON_CONFIG } from '@/content/site/config';
import { X, CheckCircle2, ShieldCheck, ArrowRight, ArrowLeft } from 'lucide-react';
import { isIndianMobile } from '@/lib/phone';

interface ConsultationModalProps {
  isOpen: boolean;
  onClose: () => void;
  prefilledGoal?: string;
}

type ModalStep = 'basic' | 'details' | 'confirmed';

export const ConsultationModal: React.FC<ConsultationModalProps> = ({
  isOpen,
  onClose,
  prefilledGoal = 'Retirement Planning',
}) => {
  const [step, setStep] = useState<ModalStep>('basic');
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    goal: prefilledGoal,
    investmentHorizon: '5–10 Years',
    monthlySavings: '₹10,000 – ₹25,000',
    notes: '',
    consent: false, // Explicitly unchecked by default
    contactPreference: 'WhatsApp',
    companyWebsite: '',
  });

  const [startedAt, setStartedAt] = useState(() => Date.now());
  useEffect(() => {
    if (isOpen) {
      setStartedAt(Date.now());
      setStep('basic');
      setErrors({});
    }
  }, [isOpen]);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const formAlertRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!errors.form) return;
    formAlertRef.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    formAlertRef.current?.focus();
  }, [errors.form]);

  const [submitting, setSubmitting] = useState(false);
  const [assignedLeadId, setAssignedLeadId] = useState('');

  // Keyboard and focus behaviour for the dialog: Escape closes, Tab stays inside,
  // the page behind does not scroll, and focus returns to the opener on close.
  const panelRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  useEffect(() => {
    if (!isOpen) return undefined;
    const opener = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const focusable = () => Array.from(
      panelRef.current?.querySelectorAll<HTMLElement>('button, a[href], input, select, textarea, [tabindex]:not([tabindex="-1"])') ?? [],
    ).filter((node) => !node.hasAttribute('disabled') && node.getAttribute('tabindex') !== '-1' && node.getClientRects().length > 0);
    const focusTimer = window.setTimeout(() => {
      const first = panelRef.current?.querySelector<HTMLElement>('input:not([type=hidden]):not([tabindex="-1"])') ?? focusable()[0];
      first?.focus();
    }, 30);
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setStep('basic');
        setErrors({});
        onCloseRef.current();
        return;
      }
      if (event.key !== 'Tab') return;
      const items = focusable();
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', onKey);
      opener?.focus();
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const validateStep1 = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.name.trim()) {
      newErrors.name = 'Please provide your full name.';
    }
    if (!isIndianMobile(formData.phone)) {
      newErrors.phone = 'Enter a 10-digit Indian mobile number starting with 6, 7, 8 or 9.';
    }
    if (!formData.consent) {
      newErrors.consent = 'Please check the box to confirm consent for us to store your enquiry and reply.';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateStep2 = () => {
    const newErrors: Record<string, string> = {};
    if (formData.email.trim() && !/^\S+@\S+\.\S+$/.test(formData.email.trim())) {
      newErrors.email = 'Please provide a valid email address.';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Step 1 Submission: immediately secures lead so no lead is lost if user leaves
  const handleStep1Submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateStep1()) return;
    if (formData.companyWebsite.trim()) {
      setErrors({ form: 'Unable to accept this submission.' });
      return;
    }

    setSubmitting(true);
    try {
      const planningCtx = planningContextService.getPlanningContext();
      const payload: LeadContext = {
        name: formData.name.trim(),
        phone: formData.phone.trim(),
        email: formData.email.trim(),
        goal: formData.goal,
        investmentHorizon: formData.investmentHorizon,
        monthlySavings: formData.monthlySavings,
        notes: formData.notes.trim(),
        quizProfile: planningCtx.quizProfileTitle,
        quizScore: planningCtx.quizScore,
        plannerSummary: planningCtx.quizProfileTitle
          ? `User completed fit diagnostic: ${planningCtx.quizProfileTitle} (Score: ${planningCtx.quizScore})`
          : undefined,
        source: 'Consultation Modal - Step 1',
        consent: formData.consent,
        contactPreference: formData.contactPreference,
        formStartedAt: startedAt,
        companyWebsite: formData.companyWebsite,
      };

      const res = await leadService.submitLead(payload);
      if (!res.success || !res.leadId || typeof res.leadId !== 'string' || !res.leadId.trim()) {
        setErrors({ form: leadErrorLine(res.message || 'Unable to secure consultation request. Please try again.') });
        return;
      }
      setAssignedLeadId(res.leadId.trim());
      setErrors({});
      setStep('details');
      analytics.track('consultation_step1_submitted', {
        hasPhone: true,
      });
    } catch {
      setErrors({ form: 'An unexpected connection error occurred. Please try again.' });
    } finally {
      setSubmitting(false);
    }
  };

  // Step 2 Submission: updates the existing lead with additional context
  const handleStep2Submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateStep2()) return;

    setSubmitting(true);
    try {
      const planningCtx = planningContextService.getPlanningContext();
      const payload: LeadContext = {
        leadId: assignedLeadId,
        name: formData.name.trim(),
        phone: formData.phone.trim(),
        email: formData.email.trim(),
        goal: formData.goal,
        investmentHorizon: formData.investmentHorizon,
        monthlySavings: formData.monthlySavings,
        notes: formData.notes.trim(),
        quizProfile: planningCtx.quizProfileTitle,
        quizScore: planningCtx.quizScore,
        plannerSummary: planningCtx.quizProfileTitle
          ? `User completed fit diagnostic: ${planningCtx.quizProfileTitle} (Score: ${planningCtx.quizScore})`
          : undefined,
        source: 'Consultation Modal - Step 2 Complete',
        consent: true,
        contactPreference: formData.contactPreference,
        formStartedAt: startedAt,
        companyWebsite: formData.companyWebsite,
      };

      const res = await leadService.submitLead(payload);
      if (!res.success) {
        setErrors({
          form: res.message || 'Could not update your additional notes. You can retry or click Skip & Finish.',
        });
        return;
      }
      setErrors({});
      setStep('confirmed');
      analytics.track('consultation_submitted', {
        goal: formData.goal,
        hasQuizProfile: Boolean(planningCtx.quizProfileTitle),
      });
    } catch {
      setErrors({
        form: 'A connection issue occurred while updating your notes. You can retry or click Skip & Finish.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleSkipStep2 = () => {
    setErrors({});
    setStep('confirmed');
    analytics.track('consultation_step2_skipped', {
      leadId: assignedLeadId,
    });
  };

  const handleResetAndClose = () => {
    setStep('basic');
    setErrors({});
    onClose();
  };

  return (
    <div
      className="fw-skin fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in duration-200"
      role="dialog"
      aria-modal="true"
      aria-labelledby="consultation-modal-title"
    >
      <div ref={panelRef} className="relative w-full max-w-lg bg-white rounded-2xl shadow-xl border border-[#DCE4EE] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4.5 border-b border-[#DCE4EE] bg-[#FAFBFC]">
          <div>
            <h2 id="consultation-modal-title" className="text-base font-semibold text-slate-900">
              {step === 'details' ? 'Tell us a bit more (Optional)' : 'Connect With Us'}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {step === 'details'
                ? 'Help us prepare for your conversation, or skip to finish.'
                : 'A calm conversation with Farcon Wealth’s AMFI-registered distributor team.'}
            </p>
          </div>
          <button
            type="button"
            onClick={handleResetAndClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
            aria-label="Close dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6">
          {step === 'confirmed' ? (
            <div className="text-center py-6 space-y-4">
              <div className="w-12 h-12 bg-[#78A832]/10 text-[#78A832] rounded-full flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h2 className="text-lg font-semibold text-slate-900">
                Consultation Request Confirmed
              </h2>
              <p className="text-xs text-slate-600 max-w-sm mx-auto leading-relaxed">
                Thank you, <strong>{formData.name}</strong>. The Farcon Wealth team will look at {formData.goal} and reply on <strong>{formData.phone}</strong> via {formData.contactPreference}.
              </p>
              <div className="inline-block px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-md text-[11px] text-slate-500 font-mono">
                Reference ID: {assignedLeadId}
              </div>
              <div className="pt-4">
                <button
                  onClick={handleResetAndClose}
                  className="px-6 py-2.5 text-xs font-semibold text-white bg-[#101A2C] rounded-md hover:bg-slate-800 transition-colors"
                >
                  Return to Exploration
                </button>
              </div>
            </div>
          ) : step === 'details' ? (
            /* STEP 2: Progressive disclosure for optional details */
            <form onSubmit={handleStep2Submit} className="space-y-4" noValidate>
              {errors.form && (
                <div ref={formAlertRef} tabIndex={-1} className="p-3 text-xs bg-red-50 text-red-700 rounded-md border border-red-200" role="alert" aria-live="assertive">
                  {errors.form}
                </div>
              )}

              <div>
                <label htmlFor="consult-how-can-we-help-you-with-your" className="block text-xs font-medium text-slate-700 mb-1">
                  How can we help you with your financial goals? <span className="text-slate-400">(Optional)</span>
                </label>
                <textarea
                  id="consult-how-can-we-help-you-with-your"
                  rows={2}
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  placeholder="e.g. Existing funds overlap, transitioning from fixed deposits, or starting first SIP"
                  className="w-full px-3 py-2 text-xs rounded-md border border-slate-300 focus:border-slate-900 focus:outline-hidden resize-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="consult-how-should-we-contact" className="block text-xs font-medium text-slate-700 mb-1">
                    How should we contact?
                  </label>
                  <select
                  id="consult-how-should-we-contact"
                    value={formData.contactPreference}
                    onChange={(e) => setFormData({ ...formData, contactPreference: e.target.value })}
                    className="w-full px-3 py-2 text-xs rounded-md border border-slate-300 focus:border-slate-900 focus:outline-hidden bg-white"
                  >
                    <option value="WhatsApp">WhatsApp</option>
                    <option value="Call">Call</option>
                    <option value="Email">Email</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="consult-email-address-optional" className="block text-xs font-medium text-slate-700 mb-1">
                    Email Address <span className="text-slate-400">(Optional)</span>
                  </label>
                  <input
                  id="consult-email-address-optional"
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="name@domain.com"
                    autoComplete="email"
                    className={`w-full px-3 py-2 text-xs rounded-md border ${
                      errors.email ? 'border-red-500' : 'border-slate-300 focus:border-slate-900'
                    } focus:outline-hidden`}
                  />
                  {errors.email && <p className="text-[11px] text-red-600 mt-1">{errors.email}</p>}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="consult-primary-goal" className="block text-xs font-medium text-slate-700 mb-1">
                    Primary Goal
                  </label>
                  <select
                  id="consult-primary-goal"
                    value={formData.goal}
                    onChange={(e) => setFormData({ ...formData, goal: e.target.value })}
                    className="w-full px-3 py-2 text-xs rounded-md border border-slate-300 focus:border-slate-900 focus:outline-hidden bg-white"
                  >
                    <option value="Goal-Based SIP Planning">Goal-Based SIP Planning</option>
                    <option value="Portfolio Review & Consolidation">Portfolio Review & Consolidation</option>
                    <option value="Retirement Planning">Retirement Planning</option>
                    <option value="Child Education Fund">Child Education Fund</option>
                    <option value="ELSS / Tax Saving">ELSS / Tax Saving (80C)</option>
                    <option value="Systematic Withdrawal (SWP)">Systematic Withdrawal (SWP)</option>
                    <option value="General Mutual Fund Guidance">General Mutual Fund Guidance</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="consult-investment-horizon" className="block text-xs font-medium text-slate-700 mb-1">
                    Investment Horizon
                  </label>
                  <select
                  id="consult-investment-horizon"
                    value={formData.investmentHorizon}
                    onChange={(e) => setFormData({ ...formData, investmentHorizon: e.target.value })}
                    className="w-full px-3 py-2 text-xs rounded-md border border-slate-300 focus:border-slate-900 focus:outline-hidden bg-white"
                  >
                    <option value="1–3 Years">1–3 Years (Near Term)</option>
                    <option value="3–5 Years">3–5 Years (Medium Term)</option>
                    <option value="5–10 Years">5–10 Years (Long Term)</option>
                    <option value="10+ Years">10+ Years (Retirement/Generational)</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleSkipStep2}
                  className="flex-1 py-2.5 px-4 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer text-center"
                >
                  Skip & Finish
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 py-2.5 px-4 text-xs font-semibold text-white bg-[#101A2C] hover:bg-[#15243B] rounded-lg transition-colors flex items-center justify-center gap-2 shadow-xs disabled:opacity-50 cursor-pointer"
                >
                  {submitting ? (
                    <span>Saving...</span>
                  ) : (
                    <>
                      <span>Save & Complete</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </>
                  )}
                </button>
              </div>
            </form>
          ) : (
            /* STEP 1: Fast lead capture with required fields and explicit consent */
            <form onSubmit={handleStep1Submit} className="space-y-4" noValidate>
              <label className="hp" aria-hidden="true">
                Website
                <input tabIndex={-1} autoComplete="off" value={formData.companyWebsite} onChange={(event) => setFormData((current) => ({ ...current, companyWebsite: event.target.value }))} />
              </label>
              {errors.form && (
                <div ref={formAlertRef} tabIndex={-1} className="p-3 text-xs bg-red-50 text-red-700 rounded-md border border-red-200" role="alert" aria-live="assertive">
                  {errors.form}
                </div>
              )}

              <div>
                <label htmlFor="consult-full-name" className="block text-xs font-medium text-slate-700 mb-1">
                  Full Name <span className="text-red-500">*</span>
                </label>
                <input
                  id="consult-full-name"
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Rajesh Sharma"
                  autoComplete="name"
                  aria-invalid={Boolean(errors.name)}
                  className={`w-full px-3 py-2 text-xs rounded-md border ${
                    errors.name ? 'border-red-500 focus:ring-red-200' : 'border-slate-300 focus:border-slate-900'
                  } focus:outline-hidden`}
                />
                {errors.name && <p className="text-[11px] text-red-600 mt-1">{errors.name}</p>}
              </div>

              <div>
                <label htmlFor="consult-mobile-number" className="block text-xs font-medium text-slate-700 mb-1">
                  Mobile Number <span className="text-red-500">*</span>
                </label>
                <input
                  id="consult-mobile-number"
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="10-digit Indian mobile number"
                  autoComplete="tel-national"
                  aria-invalid={Boolean(errors.phone)}
                  className={`w-full px-3 py-2 text-xs rounded-md border ${
                    errors.phone ? 'border-red-500' : 'border-slate-300 focus:border-slate-900'
                  } focus:outline-hidden`}
                />
                {errors.phone && <p className="text-[11px] text-red-600 mt-1">{errors.phone}</p>}
              </div>

              {/* Regulatory Assurance Strip */}
              <div className="flex items-start gap-2.5 p-3 bg-[#F2F6FB] rounded-xl border border-[#DCE4EE] text-[11px] text-slate-600">
                <ShieldCheck className="w-4 h-4 text-[#78A832] shrink-0 mt-0.5" />
                <p>
                  Goal-oriented mutual fund distribution. AMFI Registered (ARN: {FARCON_CONFIG.arn}). Farcon Wealth does not hold custody of your investment funds. Investments are made through official channels in the investor’s name.
                </p>
              </div>

              {/* Explicit Consent Checkbox - UNCHECKED BY DEFAULT */}
              <label className="flex items-start gap-2 text-[11px] text-slate-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.consent}
                  onChange={(e) => setFormData({ ...formData, consent: e.target.checked })}
                  className="mt-0.5"
                />
                <span>
                  I agree Farcon Wealth may store this enquiry and reply about it. Read our{' '}
                  <a href="/privacy" target="_blank" rel="noreferrer" className="underline text-slate-800">
                    privacy policy
                  </a>.
                </span>
              </label>
              {errors.consent && <p className="text-[11px] text-red-600">{errors.consent}</p>}

              {errors.form && (
                <a className="hf-btn hf-btn-outline" href={`https://wa.me/${FARCON_CONFIG.whatsappNumber}`} target="_blank" rel="noreferrer">
                  Message us on WhatsApp
                </a>
              )}

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-2.5 px-4 text-xs font-semibold text-white bg-[#101A2C] hover:bg-[#15243B] rounded-lg transition-colors flex items-center justify-center gap-2 shadow-xs disabled:opacity-50 cursor-pointer"
                >
                  {submitting ? (
                    <span>Securing Request...</span>
                  ) : (
                    <>
                      <span>Continue to Details</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
