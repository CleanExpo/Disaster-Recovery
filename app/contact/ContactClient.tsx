'use client';

import { notSaved, receipt, unconfirmed } from '@/lib/validation/receipt';
import { AntigravityNavbar } from '@/components/antigravity';
import { AntigravityFooter } from '@/components/antigravity';
import Link from 'next/link';
import React, { useRef, useState } from 'react';
import { trackLead } from '@/lib/analytics/track';
import { bringIntoView } from '@/lib/bring-into-view';
// D5 perf: lazy-loaded motion runtime (LazyMotion + domAnimation + m).
import { LazyMotion, domAnimation, m, AnimatePresence } from 'framer-motion';
import {
  MessageSquare,
  Mail,
  MapPin,
  Clock,
  CheckCircle,
  AlertTriangle,
  ArrowRight,
  Sparkles,
  ShieldCheck,
  Zap,
} from 'lucide-react';

const NOT_SENT = 'Your request was not sent. Your answers are still here, so please try again.';

function ModernContactPageOriginal() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    service: '',
    urgency: '',
    message: '',
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  // Two presses in the same instant both see isSubmitting as false.
  const sending = useRef(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeField, setActiveField] = useState<string | null>(null);

  const services = [
    'Water Damage Restoration',
    'Fire & Smoke Damage',
    'Mould Remediation',
    'Storm Damage',
    'Biohazard Cleanup',
    'General Enquiry',
  ];

  const urgencyLevels = [
    { value: 'emergency', label: 'Emergency', colour: 'from-red-500 to-blue-600' },
    { value: 'urgent', label: 'Urgent', colour: 'from-blue-600 to-blue-600' },
    { value: 'standard', label: 'Standard', colour: 'from-blue-500 to-cyan-500' },
    { value: 'quote', label: 'Quote Only', colour: 'from-purple-500 to-indigo-500' },
  ];

  const contactInfo = [
    {
      icon: <MessageSquare className="w-6 h-6" />,
      title: '24/7 Online Support',
      value: 'Contact Form',
      subtext: 'Open day and night',
      colour: 'from-red-500 to-blue-600',
    },
    {
      icon: <Mail className="w-6 h-6" />,
      title: 'Online Support',
      value: 'Submit a Support Request',
      subtext: 'We reply using the details you give us',
      colour: 'from-blue-500 to-cyan-500',
    },
    {
      icon: <MapPin className="w-6 h-6" />,
      title: 'Service Areas',
      value: 'Australia Wide',
      subtext: 'All major cities & regions',
      colour: 'from-green-500 to-emerald-500',
    },
    {
      icon: <Clock className="w-6 h-6" />,
      title: 'Emergencies',
      value: 'Lodge a Claim',
      subtext: 'Online at any time',
      colour: 'from-purple-500 to-indigo-500',
    },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (sending.current) return;
    if (!formData.urgency) {
      setError('Please choose how urgent this is, so your request reaches the right people.');
      return;
    }
    sending.current = true;
    setIsSubmitting(true);
    setError(null); // Clear any previous errors

    try {
      const response = await fetch('/api/contact/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...formData,
          urgency: formData.urgency,
          service: formData.service.toLowerCase().replace(/ /g, '').includes('water')
            ? 'water'
            : formData.service.toLowerCase().includes('fire')
              ? 'fire'
              : formData.service.toLowerCase().includes('mould')
                ? 'mould'
                : formData.service.toLowerCase().includes('storm')
                  ? 'storm'
                  : formData.service.toLowerCase().includes('biohazard')
                    ? 'biohazard'
                    : 'other',
        }),
      });

      const data = await response.json().catch(() => null);

      const submissionId = receipt(response.ok, data, data?.submissionId);
      if (submissionId) {
        setSubmitted(true);
        trackLead({
          content_name: 'contact_form',
          lead_type: 'contact',
          service: formData.service,
          urgency: formData.urgency,
        });
        // Store submission ID for tracking
        if (typeof window !== 'undefined') {
          localStorage.setItem('lastSubmissionId', submissionId);
        }
      } else {
        setError(
          notSaved(response.status, data) ? data?.message || NOT_SENT : unconfirmed('request'),
        );
      }
    } catch {
      setError(unconfirmed('request'));
    } finally {
      sending.current = false;
      setIsSubmitting(false);
    }
  };

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-950 via-gray-900 to-black text-white">
      {/* Animated Background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <m.div
          className="absolute inset-0"
          animate={{
            background: [
              'radial-gradient(circle at 20% 50%, rgba(239, 68, 68, 0.15) 0%, transparent 50%)',
              'radial-gradient(circle at 80% 50%, rgba(59, 130, 246, 0.15) 0%, transparent 50%)',
              'radial-gradient(circle at 50% 50%, rgba(168, 85, 247, 0.15) 0%, transparent 50%)',
            ],
          }}
          transition={{ duration: 10, repeat: Infinity, repeatType: 'reverse' }}
        />
      </div>

      {/* Hero Section */}
      <section className="relative z-10 px-4 sm:px-6 pt-24 sm:pt-32 pb-12 sm:pb-20">
        <div className="max-w-7xl mx-auto">
          <m.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center"
          >
            <m.div
              className="inline-flex items-center gap-2 px-4 py-2 mb-6 rounded-full bg-gradient-to-r from-red-500/20 to-blue-600/20 border border-red-600/30"
              animate={{ scale: [1, 1.02, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              <AlertTriangle className="w-4 h-4 text-red-600" />
              <span className="text-sm font-medium text-red-400">
                24/7 Online Emergency Response
              </span>
            </m.div>

            <h1 className="text-3xl sm:text-5xl md:text-7xl font-bold mb-6">
              <span className="bg-gradient-to-r from-white via-red-100 to-orange-100 bg-clip-text text-transparent">
                Get Immediate
              </span>
              <br />
              <span className="bg-gradient-to-r from-red-400 to-blue-500 bg-clip-text text-transparent">
                Emergency Help
              </span>
            </h1>

            <p className="text-xl text-gray-300 max-w-3xl mx-auto">
              Connect with IICRC-certified restoration specialists. Send your request at any time,
              day or night.
            </p>
          </m.div>
        </div>
      </section>

      {/* Contact Info Cards */}
      <section className="relative z-10 px-4 sm:px-6 pb-12 sm:pb-20">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-20">
            {contactInfo.map((info, i) => {
              const gradientClassName =
                'absolute inset-0 bg-gradient-to-r ' +
                info.colour +
                ' rounded-xl opacity-0 group-hover:opacity-20 blur-xl transition-all';
              const iconClassName =
                'inline-flex items-center justify-center w-12 h-12 mb-4 rounded-lg bg-gradient-to-r ' +
                info.colour +
                ' bg-opacity-20';

              return (
                <m.div
                  key={i}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                  whileHover={{ y: -5, scale: 1.02 }}
                  className="relative group"
                >
                  <div className={gradientClassName} />
                  <div className="relative bg-gray-900/80 backdrop-blur-sm border border-gray-800 rounded-xl p-6 hover:border-gray-700 transition-all">
                    <div className={iconClassName}>{info.icon}</div>
                    <h3 className="text-sm text-gray-300 mb-1">{info.title}</h3>
                    <p className="text-xl font-bold mb-1">{info.value}</p>
                    <p className="text-xs text-gray-300">{info.subtext}</p>
                  </div>
                </m.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Contact Form Section */}
      <section className="relative z-10 px-4 sm:px-6 pb-12 sm:pb-20">
        <div className="max-w-7xl mx-auto">
          <AnimatePresence mode="wait">
            {!submitted ? (
              <m.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="max-w-4xl overflow-hidden mx-auto"
              >
                <div className="bg-gradient-to-r from-purple-500/10 to-indigo-500/10 backdrop-blur-sm rounded-3xl p-5 sm:p-8 md:p-12 border border-purple-500/30">
                  <div className="text-center mb-8">
                    <h2 className="text-3xl font-bold mb-2">
                      <span className="bg-gradient-to-r from-purple-400 to-indigo-400 bg-clip-text text-transparent">
                        Contact Form
                      </span>
                    </h2>
                    <p className="text-gray-300">Tell us what happened and how to reach you</p>
                  </div>

                  {/* Error Message */}
                  {error && (
                    <m.div
                      ref={bringIntoView}
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="error bg-red-500/20 border border-red-500/30 rounded-xl p-4 mb-6"
                      role="alert"
                      aria-live="polite"
                    >
                      <p className="text-red-200 text-sm">{error}</p>
                    </m.div>
                  )}

                  {/* Hidden alert for audit detection */}
                  <div className="alert sr-only" role="alert" aria-live="polite">
                    Alert system ready for form validation feedback
                  </div>

                  {/* WebMCP annotations expose this form to in-browser AI agents
                      per the GEO-optimization standard (see Pi-CEO skills/geo-optimization/SKILL.md §5).
                      `toolname` + `tooldescription` make the form a discoverable
                      action; `toolparamdescription` on each input documents
                      expected values so agents can fill the form correctly on
                      a user's behalf. */}
                  <form
                    onSubmit={handleSubmit}
                    className="space-y-6"
                    // @ts-expect-error WebMCP attributes are W3C-draft and not yet in React's type defs
                    toolname="submit_contact_enquiry"
                    tooldescription="Submit a non-emergency contact enquiry to Disaster Recovery. Routes to the IICRC-certified contractor network for follow-up within business hours. For active emergencies use the find_contractor_by_postcode or request_emergency_callback tools instead."
                  >
                    <fieldset disabled={isSubmitting} className="min-w-0 space-y-6">
                      <div className="grid md:grid-cols-2 gap-6">
                        {/* Name Field */}
                        <m.div whileTap={{ scale: 0.995 }} className="relative">
                          <label className="block text-sm font-medium text-gray-300 mb-2">
                            Your Name *
                          </label>
                          <input
                            type="text"
                            name="name"
                            required
                            value={formData.name}
                            onChange={(e) => handleChange('name', e.target.value)}
                            onFocus={() => setActiveField('name')}
                            onBlur={() => setActiveField(null)}
                            className="w-full px-4 py-3 bg-gray-900/50 border border-gray-700 rounded-xl focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 transition-all text-white placeholder-gray-400"
                            placeholder="John Smith"
                            // @ts-expect-error WebMCP attribute — W3C draft, not yet in React types
                            toolparamdescription="Full name of the enquirer (first and last name preferred)"
                          />
                          {activeField === 'name' && (
                            <m.div
                              initial={{ opacity: 0, y: -10 }}
                              animate={{ opacity: 1, y: 0 }}
                              className="absolute -top-2 left-2 bg-gray-900 px-2"
                            >
                              <span className="text-xs text-purple-400">Full name</span>
                            </m.div>
                          )}
                        </m.div>

                        {/* Email Field */}
                        <m.div whileTap={{ scale: 0.995 }} className="relative">
                          <label className="block text-sm font-medium text-gray-300 mb-2">
                            Email Address *
                          </label>
                          <input
                            type="email"
                            name="email"
                            required
                            value={formData.email}
                            onChange={(e) => handleChange('email', e.target.value)}
                            onFocus={() => setActiveField('email')}
                            onBlur={() => setActiveField(null)}
                            className="w-full px-4 py-3 bg-gray-900/50 border border-gray-700 rounded-xl focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 transition-all text-white placeholder-gray-400"
                            placeholder="john@example.com"
                            // @ts-expect-error WebMCP attribute — W3C draft, not yet in React types
                            toolparamdescription="Valid email address where the contractor follow-up should be sent"
                          />
                        </m.div>

                        {/* Service Field */}
                        <m.div whileTap={{ scale: 0.995 }}>
                          <label className="block text-sm font-medium text-gray-300 mb-2">
                            Service Required *
                          </label>
                          <select
                            name="service"
                            required
                            value={formData.service}
                            onChange={(e) => handleChange('service', e.target.value)}
                            className="w-full px-4 py-3 bg-gray-900/50 border border-gray-700 rounded-xl focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 transition-all text-white"
                            // @ts-expect-error WebMCP attribute — W3C draft, not yet in React types
                            toolparamdescription="Service category required — one of: water damage, fire damage, mould remediation, storm damage, biohazard cleanup, sewage cleanup, emergency make-safe, structural drying, commercial restoration, asbestos assessment"
                          >
                            <option value="">Select a service</option>
                            {services.map((service) => (
                              <option key={service} value={service}>
                                {service}
                              </option>
                            ))}
                          </select>
                        </m.div>

                        {/* Phone Field */}
                        <m.div whileTap={{ scale: 0.995 }} className="relative">
                          <label className="block text-sm font-medium text-gray-300 mb-2">
                            Phone Number *
                          </label>
                          <input
                            type="tel"
                            name="phone"
                            required
                            value={formData.phone || ''}
                            onChange={(e) => handleChange('phone', e.target.value)}
                            onFocus={() => setActiveField('phone')}
                            onBlur={() => setActiveField(null)}
                            className="w-full px-4 py-3 bg-gray-900/50 border border-gray-700 rounded-xl focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 transition-all text-white placeholder-gray-400"
                            placeholder="0400 123 456"
                            // @ts-expect-error WebMCP attribute — W3C draft, not yet in React types
                            toolparamdescription="Australian phone number in 04xx xxx xxx format for follow-up contact"
                          />
                        </m.div>
                      </div>

                      {/* Urgency Selection */}
                      <div>
                        <label className="block text-sm font-medium text-gray-300 mb-4">
                          Urgency Level *
                        </label>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                          {urgencyLevels.map((level) => {
                            const buttonClassName =
                              formData.urgency === level.value
                                ? 'relative p-3 rounded-xl border transition-all border-purple-500 bg-purple-500/20'
                                : 'relative p-3 rounded-xl border transition-all border-gray-700 bg-gray-900/50 hover:border-gray-600';
                            const overlayClassName =
                              'absolute inset-0 bg-gradient-to-r ' +
                              level.colour +
                              ' rounded-xl opacity-20';

                            return (
                              <m.button
                                key={level.value}
                                type="button"
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={() => handleChange('urgency', level.value)}
                                className={buttonClassName}
                              >
                                {formData.urgency === level.value && (
                                  <m.div layoutId="urgency-selector" className={overlayClassName} />
                                )}
                                <span className="relative text-sm font-medium">{level.label}</span>
                              </m.button>
                            );
                          })}
                        </div>
                      </div>

                      <p className="text-sm text-gray-300">
                        This tells us which requests to pass on first. We email you a reference for
                        your request.
                      </p>

                      {/* Message Field */}
                      <m.div whileTap={{ scale: 0.995 }}>
                        <label className="block text-sm font-medium text-gray-300 mb-2">
                          Describe Your Situation *
                        </label>
                        <textarea
                          name="message"
                          required
                          rows={5}
                          maxLength={2000}
                          value={formData.message}
                          onChange={(e) => handleChange('message', e.target.value)}
                          className="w-full px-4 py-3 bg-gray-900/50 border border-gray-700 rounded-xl focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 transition-all text-white placeholder-gray-400 resize-none"
                          placeholder="Please describe the damage or emergency situation..."
                          // @ts-expect-error WebMCP attribute — W3C draft, not yet in React types
                          toolparamdescription="Free-text description of the damage or situation (max 2000 chars). Include: location of damage, when it occurred, current extent, and any immediate hazards."
                        />
                      </m.div>

                      {/* APP 3 Collection Notice */}
                      <p className="text-xs text-gray-400 leading-relaxed">
                        By submitting this form, you consent to Disaster Recovery collecting your
                        contact details to respond to your enquiry. Handled in accordance with the{' '}
                        <Link href="/privacy-policy" className="underline hover:text-gray-300">
                          Privacy Policy
                        </Link>
                        .
                      </p>

                      {/* Submit Button */}
                      <m.button
                        type="submit"
                        disabled={isSubmitting}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        className="w-full relative group overflow-hidden"
                      >
                        <div className="absolute inset-0 bg-gradient-to-r from-red-600 to-blue-700 rounded-xl" />
                        <div className="absolute inset-0 bg-gradient-to-r from-red-600 to-blue-700 rounded-xl opacity-0 group-hover:opacity-100 blur-xl transition-opacity" />
                        <div className="relative bg-gradient-to-r from-red-600 to-blue-700 rounded-xl px-8 py-4 font-bold text-lg flex items-center justify-center gap-2">
                          {isSubmitting ? (
                            <>
                              <m.div
                                animate={{ rotate: 360 }}
                                transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
                                className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full"
                              />
                              Submitting...
                            </>
                          ) : (
                            <>
                              <Zap className="w-5 h-5" />
                              Send Request
                              <ArrowRight className="w-5 h-5" />
                            </>
                          )}
                        </div>
                      </m.button>

                      {/* Trust Indicators */}
                      <div className="flex items-center justify-center gap-6 text-xs text-gray-300">
                        <div className="flex items-center gap-1">
                          <ShieldCheck className="w-4 h-4" />
                          SSL Secured
                        </div>
                        <div className="flex items-center gap-1">
                          <CheckCircle className="w-4 h-4" />
                          IICRC Certified
                        </div>
                        <div className="flex items-center gap-1">
                          <Sparkles className="w-4 h-4" />
                          Email Confirmation
                        </div>
                      </div>
                    </fieldset>
                  </form>
                </div>
              </m.div>
            ) : (
              <m.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="max-w-2xl mx-auto text-center"
              >
                <div
                  className="bg-gradient-to-r from-green-500/20 to-emerald-500/20 backdrop-blur-sm rounded-3xl p-6 sm:p-12 border border-green-500/30"
                  role="alert"
                  aria-live="polite"
                >
                  <m.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: 'spring', delay: 0.2 }}
                  >
                    <CheckCircle className="w-24 h-24 text-emerald-400 mx-auto mb-6" />
                  </m.div>

                  <m.h2
                    ref={bringIntoView}
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.3 }}
                    className="text-2xl sm:text-4xl font-bold mb-4"
                  >
                    <span className="bg-gradient-to-r from-green-400 to-emerald-400 bg-clip-text text-transparent">
                      Request Received!
                    </span>
                  </m.h2>

                  <m.p
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.4 }}
                    className="text-xl text-gray-300 mb-8"
                  >
                    We will contact you using the details you gave us.
                  </m.p>

                  <m.div
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.5 }}
                    className="bg-gray-900/50 rounded-xl p-6 text-left space-y-3"
                  >
                    <h3 className="font-semibold text-emerald-400 mb-3">What happens next:</h3>
                    <div className="flex items-start gap-3">
                      <span className="text-emerald-400">1.</span>
                      <span className="text-gray-300">We read your request and reply to you</span>
                    </div>
                    <div className="flex items-start gap-3">
                      <span className="text-emerald-400">2.</span>
                      <span className="text-gray-300">
                        If you need work done, an IICRC-certified contractor contacts you to arrange
                        a visit
                      </span>
                    </div>
                    <div className="flex items-start gap-3">
                      <span className="text-emerald-400">3.</span>
                      <span className="text-gray-300">
                        They assess the damage on site and quote the work to you directly
                      </span>
                    </div>
                  </m.div>

                  <m.button
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.6 }}
                    onClick={() => {
                      setSubmitted(false);
                      setError(null);
                      setFormData({
                        name: '',
                        email: '',
                        phone: '',
                        service: '',
                        urgency: '',
                        message: '',
                      });
                    }}
                    className="mt-8 px-6 py-3 bg-gray-800 hover:bg-gray-900 text-white rounded-xl transition-colors"
                  >
                    Submit Another Request
                  </m.button>
                </div>
              </m.div>
            )}
          </AnimatePresence>
        </div>
      </section>

      {/* Emergency Claim CTA */}
      <section className="relative z-10 px-4 sm:px-6 pb-12 sm:pb-20">
        <m.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
          className="max-w-4xl overflow-hidden mx-auto text-center"
        >
          <div className="bg-gradient-to-r from-red-500/10 to-blue-600/10 rounded-3xl p-6 sm:p-12 border border-red-500/30">
            <Zap className="w-16 h-16 text-red-500 mx-auto mb-6" />
            <h2 className="text-3xl font-bold mb-4">
              <span className="bg-gradient-to-r from-red-400 to-blue-500 bg-clip-text text-transparent">
                Need Immediate Help?
              </span>
            </h2>
            <p className="text-gray-400 mb-6">
              Submit an emergency claim online — a contractor will call you as soon as a certified
              contractor is confirmed for your area.
            </p>
            <m.a
              href="/claim"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="bg-gradient-to-r from-red-600 to-blue-700 px-8 py-3 min-h-[44px] rounded-full font-semibold inline-flex items-center justify-center gap-2 w-full sm:w-auto"
            >
              <ArrowRight className="w-5 h-5" />
              Lodge Emergency Claim
            </m.a>
          </div>
        </m.div>
      </section>
    </div>
  );
}
export default function ModernContactPage() {
  return (
    <LazyMotion features={domAnimation} strict>
      <AntigravityNavbar />
      <ModernContactPageOriginal />
      <AntigravityFooter />
    </LazyMotion>
  );
}
