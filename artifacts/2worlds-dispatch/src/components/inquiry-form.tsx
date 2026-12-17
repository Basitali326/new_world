import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { ArrowRight } from 'lucide-react';
import { Link } from 'wouter';
import { useCreateSmsConsent } from '@workspace/api-client-react';
import { Form } from '@/components/ui/form';
import { SMS_CONSENT_TEXT } from '@/lib/sms-consent';

type InquiryFields = {
  requestType: string;
  name: string;
  email: string;
  phone: string;
  equipment: string;
  company: string;
  message: string;
  consent: boolean;
  smsConsent: boolean;
};

const inquiryKinds = [
  'Dispatch inquiry',
  'Owner-operator application',
  'Carrier application',
  'Other question',
];

export function InquiryForm() {
  const smsConsentMutation = useCreateSmsConsent();
  const [smsConsentError, setSmsConsentError] = useState('');
  const form = useForm<InquiryFields>({
    defaultValues: {
      requestType: 'Dispatch inquiry',
      name: '',
      email: '',
      phone: '',
      equipment: '',
      company: '',
      message: '',
      consent: false,
      smsConsent: false,
    },
  });

  const submitInquiry = (values: InquiryFields) => {
    const openInquiryEmail = () => {
      const body = [
        `Request type: ${values.requestType}`,
        `Name: ${values.name}`,
        `Email: ${values.email}`,
        `Phone: ${values.phone || 'Not provided'}`,
        `Company: ${values.company || 'Not provided'}`,
        `Equipment: ${values.equipment || 'Not provided'}`,
        '',
        'Message:',
        values.message,
        '',
        'The sender checked the inquiry response consent box on the website.',
      ].join('\n');

      const mailto = `mailto:info@2worldsdispatch.com?subject=${encodeURIComponent(`Website ${values.requestType} — ${values.name}`)}&body=${encodeURIComponent(body)}`;
      window.location.href = mailto;
    };

    setSmsConsentError('');
    if (!values.smsConsent) {
      openInquiryEmail();
      return;
    }

    smsConsentMutation.mutate(
      {
        data: {
          name: values.name,
          email: values.email,
          phone: values.phone,
          consent: true,
        },
      },
      {
        onSuccess: openInquiryEmail,
        onError: () => setSmsConsentError('We could not save your SMS consent. Please try again; no text messages will be sent without a saved consent record.'),
      },
    );
  };

  const errors = form.formState.errors;

  return (
    <section className="inquiry-section" aria-labelledby="inquiry-form-title">
      <div className="wrap inquiry-layout">
        <div className="inquiry-intro">
          <div className="eyebrow dark">Talk with 2Worlds Dispatch</div>
          <h2 id="inquiry-form-title">Tell us what you’re looking for.</h2>
          <p>
            Share a few details about your operation or question. Your email app
            will open with a message addressed to our team; review it and press
            Send there.
          </p>
          <p className="inquiry-email">
            Email: <a href="mailto:info@2worldsdispatch.com">info@2worldsdispatch.com</a>
          </p>
        </div>

        <Form {...form}>
          <form
            className="inquiry-form"
            noValidate
            onSubmit={form.handleSubmit(submitInquiry)}
            data-testid="form-page-inquiry"
          >
            <div className="inquiry-fields">
              <div className="inquiry-field">
                <label htmlFor="inquiry-kind">I’m contacting you about</label>
                <select id="inquiry-kind" {...form.register('requestType', { required: 'Choose an inquiry type.' })} data-testid="select-inquiry-type">
                  {inquiryKinds.map((kind) => <option key={kind}>{kind}</option>)}
                </select>
                {errors.requestType && <span className="inquiry-error" role="alert">{errors.requestType.message}</span>}
              </div>

              <div className="inquiry-field">
                <label htmlFor="inquiry-name">Your name <span aria-hidden="true">*</span></label>
                <input id="inquiry-name" autoComplete="name" maxLength={100} {...form.register('name', { required: 'Enter your name.', maxLength: 100 })} data-testid="input-inquiry-name" />
                {errors.name && <span className="inquiry-error" role="alert">{errors.name.message}</span>}
              </div>

              <div className="inquiry-field">
                <label htmlFor="inquiry-email">Email address <span aria-hidden="true">*</span></label>
                <input id="inquiry-email" type="email" autoComplete="email" maxLength={254} {...form.register('email', { required: 'Enter your email address.', pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Enter a valid email address.' } })} data-testid="input-inquiry-email" />
                {errors.email && <span className="inquiry-error" role="alert">{errors.email.message}</span>}
              </div>

              <div className="inquiry-field">
                <label htmlFor="inquiry-phone">Phone number <span className="field-optional">Optional</span></label>
                <input id="inquiry-phone" type="tel" autoComplete="tel" maxLength={32} {...form.register('phone', {
                  validate: (value) => !form.getValues('smsConsent') || value.trim().length >= 7 || 'Enter a phone number to receive SMS.',
                })} data-testid="input-inquiry-phone" />
                {errors.phone && <span className="inquiry-error" role="alert">{errors.phone.message}</span>}
                <div className="sms-optin-inline">
                  <input id="inquiry-sms-consent" type="checkbox" {...form.register('smsConsent')} data-testid="checkbox-inquiry-sms-consent" />
                  <label htmlFor="inquiry-sms-consent">
                    {SMS_CONSENT_TEXT.split('See the Privacy Policy and Terms and Conditions.')[0]}
                    See the <Link href="/privacy-policy">Privacy Policy</Link> and <Link href="/terms-and-conditions">Terms and Conditions</Link>.
                  </label>
                </div>
                <span className="inquiry-hint">Optional and unchecked by default. No marketing texts; consent is not required to submit an inquiry.</span>
                {smsConsentError && <span className="inquiry-error" role="alert" data-testid="status-inquiry-sms-consent-error">{smsConsentError}</span>}
              </div>

              <div className="inquiry-field">
                <label htmlFor="inquiry-company">Company <span className="field-optional">Optional</span></label>
                <input id="inquiry-company" autoComplete="organization" maxLength={120} {...form.register('company')} data-testid="input-inquiry-company" />
              </div>

              <div className="inquiry-field">
                <label htmlFor="inquiry-equipment">Equipment <span className="field-optional">Optional</span></label>
                <select id="inquiry-equipment" {...form.register('equipment')} data-testid="select-inquiry-equipment">
                  <option value="">Select equipment</option>
                  <option>Dry van</option>
                  <option>Refrigerated</option>
                  <option>Flatbed</option>
                  <option>Other</option>
                  <option>Not sure yet</option>
                </select>
              </div>

              <div className="inquiry-field inquiry-field-wide">
                <label htmlFor="inquiry-message">How can we help? <span aria-hidden="true">*</span></label>
                <textarea id="inquiry-message" rows={3} maxLength={3000} {...form.register('message', { required: 'Add a short message.', minLength: { value: 10, message: 'Please add a little more detail.' }, maxLength: 3000 })} data-testid="textarea-inquiry-message" />
                {errors.message && <span className="inquiry-error" role="alert">{errors.message.message}</span>}
                <span className="inquiry-hint">Please don’t include financial account numbers or sensitive identity documents.</span>
              </div>
            </div>

            <div className="inquiry-consent">
              <input id="inquiry-consent" type="checkbox" {...form.register('consent', { required: 'Consent is required to prepare an inquiry message.' })} data-testid="checkbox-inquiry-consent" />
              <label htmlFor="inquiry-consent">
                I ask 2Worlds Dispatch to use the details in my email to respond to
                this inquiry. I have read the <Link href="/privacy-policy">Privacy Policy</Link>{' '}
                and <Link href="/terms-and-conditions">Terms and Conditions</Link>. This
                does not sign me up for promotional messages.
              </label>
            </div>
            {errors.consent && <span className="inquiry-error" role="alert">{errors.consent.message}</span>}

            <div className="inquiry-submit-row">
              <button className="btn-primary inquiry-submit" type="submit" disabled={smsConsentMutation.isPending} data-testid="button-send-inquiry">
                {smsConsentMutation.isPending ? 'Saving SMS consent…' : 'Open email to send'} <ArrowRight aria-hidden="true" />
              </button>
              <p className="inquiry-send-note" role="note">
                The website does not send or store this message. You must send it
                from your email app.
              </p>
            </div>
          </form>
        </Form>
      </div>
    </section>
  );
}
