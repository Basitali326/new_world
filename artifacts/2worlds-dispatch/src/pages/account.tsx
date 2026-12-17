import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useUser } from '@clerk/react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { useQueryClient } from '@tanstack/react-query';
import { ArrowRight, BriefcaseBusiness, ClipboardList, ShieldCheck } from 'lucide-react';
import {
  getListMyApplicationsQueryKey,
  useListMyApplications,
  useSubmitApplication,
  type DispatchApplication,
  type DispatchApplicationInput,
} from '@workspace/api-client-react';
import { Form } from '@/components/ui/form';
import { Link } from 'wouter';
import { AccountShell } from '@/components/account-shell';
import { PagePhotoGallery } from '@/components/page-photo-gallery';
import { SMS_CONSENT_TEXT } from '@/lib/sms-consent';

const safetyStatement = 'I acknowledge that applicable motor-carrier and driver duties under federal, state, and local safety laws remain in force. No load, schedule, dispatch instruction, message, or service arrangement authorizes or requires unsafe or unlawful operation. A driver must not operate, and a motor carrier must not require or permit operation, when fatigue, illness, or another condition makes driving unsafe. I will raise safety concerns promptly and follow applicable requirements. Nothing in this acknowledgment waives, transfers, or limits any legal duty of the driver, motor carrier, 2 Worlds Dispatching LLC, or another person. This acknowledgment is not a dispatch-services agreement.';

const applicationSchema = z.object({
  businessName: z.string().trim().min(2, 'Enter your business or carrier name.').max(160),
  contactName: z.string().trim().min(2, 'Enter a contact name.').max(120),
  phone: z.string().trim().min(7, 'Enter a phone number with at least 7 characters.').max(32),
  operatingState: z.string().trim().min(2, 'Enter your state of operation.').max(80),
  dotNumber: z.string().trim().max(24, 'Use 24 characters or fewer.'),
  mcNumber: z.string().trim().max(24, 'Use 24 characters or fewer.'),
  equipmentType: z.enum(['Dry van', 'Refrigerated', 'Flatbed', 'Power only', 'Other']),
  preferredLanes: z.string().trim().min(2, 'Tell us which lanes you prefer.').max(500),
  serviceNeeds: z.string().trim().min(10, 'Add a little more detail about the support you need.').max(3000),
  applicationConsent: z.boolean().refine((value) => value, 'Permission to review and contact you about this application is required.'),
  smsConsent: z.boolean(),
  safetyAcknowledged: z.boolean().refine((value) => value, 'This acknowledgment is required to submit.'),
});

type ApplicationFormValues = z.infer<typeof applicationSchema>;

function statusLabel(status: DispatchApplication['status']) {
  return status.replaceAll('_', ' ').replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(value));
}

function ApplicationCard({ application }: { application: DispatchApplication }) {
  return <article className="application-row" data-testid={`application-card-${application.id}`}>
    <div className="application-row-top">
      <div>
        <h3 data-testid={`text-business-name-${application.id}`}>{application.businessName}</h3>
        <div className="application-row-meta">Submitted {formatDate(application.createdAt)} · {application.equipmentType}</div>
      </div>
      <span className={`status-pill status-${application.status}`} data-testid={`status-application-${application.id}`}>{statusLabel(application.status)}</span>
    </div>
    <dl className="application-detail">
      <div><dt>Operating state</dt><dd>{application.operatingState}</dd></div>
      <div><dt>Preferred lanes</dt><dd>{application.preferredLanes}</dd></div>
      <div><dt>Contact</dt><dd>{application.contactName} · {application.phone}</dd></div>
      <div><dt>Carrier identifiers</dt><dd>{[application.dotNumber && `DOT ${application.dotNumber}`, application.mcNumber && `MC ${application.mcNumber}`].filter(Boolean).join(' · ') || 'Not provided'}</dd></div>
    </dl>
  </article>;
}

export default function AccountPage() {
  const { user } = useUser();
  const queryClient = useQueryClient();
  const applicationsQuery = useListMyApplications({ query: { queryKey: getListMyApplicationsQueryKey() } });
  const submitApplication = useSubmitApplication();
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const form = useForm<ApplicationFormValues>({
    resolver: zodResolver(applicationSchema),
    defaultValues: {
      businessName: '',
      contactName: '',
      phone: '',
      operatingState: '',
      dotNumber: '',
      mcNumber: '',
      equipmentType: 'Dry van',
      preferredLanes: '',
      serviceNeeds: '',
      applicationConsent: false,
      smsConsent: false,
      safetyAcknowledged: false,
    },
  });

  const onSubmit = (values: ApplicationFormValues) => {
    setSubmitted(false);
    setSubmitError('');
    const payload: DispatchApplicationInput = {
      businessName: values.businessName,
      contactName: values.contactName,
      phone: values.phone,
      operatingState: values.operatingState,
      dotNumber: values.dotNumber || null,
      mcNumber: values.mcNumber || null,
      equipmentType: values.equipmentType,
      preferredLanes: values.preferredLanes,
      serviceNeeds: values.serviceNeeds,
      applicationConsent: true,
      smsConsent: values.smsConsent,
      safetyAcknowledged: true,
    };
    submitApplication.mutate({ data: payload }, {
      onSuccess: async () => {
        setSubmitted(true);
        form.reset({ ...form.getValues(), applicationConsent: false, smsConsent: false, safetyAcknowledged: false });
        await queryClient.invalidateQueries({ queryKey: getListMyApplicationsQueryKey() });
      },
      onError: () => setSubmitError('Your application could not be submitted. Please try again in a moment.'),
    });
  };

  return <AccountShell>
    <main className="account-main">
      <div className="account-heading">
        <div>
          <div className="account-eyebrow">Carrier workspace</div>
          <h1>Start with your operation.</h1>
          <p>Share the details that help us understand your equipment, lanes, and dispatch support needs. You can check review progress here.</p>
        </div>
      </div>
      <PagePhotoGallery compact label="Carrier workspace freight images" photos={[
        { src: '/images/reefer-truck-night.jpg', alt: 'A driver reviewing trip details beside a refrigerated truck' },
        { src: '/images/load-board-dispatcher.jpg', alt: 'A dispatcher reviewing freight listings at a workstation' },
        { src: '/images/flatbed-truck.jpg', alt: 'A flatbed truck carrying secured steel freight' },
      ]} />
      <div className="account-grid">
        <section className="account-panel" aria-labelledby="application-form-title">
          <div className="account-panel-head">
            <div><h2 id="application-form-title">Dispatch support application</h2><p>Fields marked required are needed to submit.</p></div>
            <BriefcaseBusiness size={20} strokeWidth={1.7} aria-hidden="true" />
          </div>
          <Form {...form}>
            <form className="account-form" onSubmit={form.handleSubmit(onSubmit)} noValidate data-testid="form-application">
              <div className="form-section-label"><span>01</span> Your operation</div>
              <div className="form-grid">
                <div className="application-field">
                  <label htmlFor="businessName">Business / carrier name *</label>
                  <input id="businessName" placeholder="e.g. Northline Transport" autoComplete="organization" {...form.register('businessName')} data-testid="input-business-name" />
                  {form.formState.errors.businessName && <span className="field-hint" role="alert">{form.formState.errors.businessName.message}</span>}
                </div>
                <div className="application-field">
                  <label htmlFor="contactName">Primary contact *</label>
                  <input id="contactName" placeholder="Full name" autoComplete="name" {...form.register('contactName')} data-testid="input-contact-name" />
                  {form.formState.errors.contactName && <span className="field-hint" role="alert">{form.formState.errors.contactName.message}</span>}
                </div>
                <div className="application-field">
                  <label htmlFor="phone">Phone number *</label>
                  <input id="phone" type="tel" placeholder="(555) 012-3456" autoComplete="tel" {...form.register('phone')} data-testid="input-phone" />
                  {form.formState.errors.phone && <span className="field-hint" role="alert">{form.formState.errors.phone.message}</span>}
                  <div className="sms-optin-inline">
                    <input id="smsConsent" type="checkbox" {...form.register('smsConsent')} data-testid="checkbox-application-sms-consent" />
                    <label htmlFor="smsConsent">
                      {SMS_CONSENT_TEXT.split('See the Privacy Policy and Terms and Conditions.')[0]}
                      See the <Link href="/privacy-policy">Privacy Policy</Link> and <Link href="/terms-and-conditions">Terms and Conditions</Link>.
                    </label>
                  </div>
                  <span className="field-hint">Optional and unchecked by default. No marketing texts; you can submit your application without SMS consent.</span>
                </div>
                <div className="application-field">
                  <label htmlFor="operatingState">Operating state *</label>
                  <input id="operatingState" placeholder="State" autoComplete="address-level1" {...form.register('operatingState')} data-testid="input-operating-state" />
                  {form.formState.errors.operatingState && <span className="field-hint" role="alert">{form.formState.errors.operatingState.message}</span>}
                </div>
                <div className="application-field">
                  <label htmlFor="dotNumber">USDOT number <span className="field-hint">Optional</span></label>
                  <input id="dotNumber" placeholder="USDOT" {...form.register('dotNumber')} data-testid="input-dot-number" />
                  {form.formState.errors.dotNumber && <span className="field-hint" role="alert">{form.formState.errors.dotNumber.message}</span>}
                </div>
                <div className="application-field">
                  <label htmlFor="mcNumber">MC number <span className="field-hint">Optional</span></label>
                  <input id="mcNumber" placeholder="MC" {...form.register('mcNumber')} data-testid="input-mc-number" />
                  {form.formState.errors.mcNumber && <span className="field-hint" role="alert">{form.formState.errors.mcNumber.message}</span>}
                </div>
              </div>
              <div className="form-section-label"><span>02</span> Equipment &amp; lanes</div>
              <div className="form-grid">
                <div className="application-field">
                  <label htmlFor="equipmentType">Primary equipment *</label>
                  <select id="equipmentType" {...form.register('equipmentType')} data-testid="select-equipment-type">
                    <option>Dry van</option><option>Refrigerated</option><option>Flatbed</option><option>Power only</option><option>Other</option>
                  </select>
                </div>
                <div className="application-field">
                  <label htmlFor="preferredLanes">Preferred lanes *</label>
                  <input id="preferredLanes" placeholder="e.g. Midwest to Southeast" {...form.register('preferredLanes')} data-testid="input-preferred-lanes" />
                  {form.formState.errors.preferredLanes && <span className="field-hint" role="alert">{form.formState.errors.preferredLanes.message}</span>}
                </div>
              </div>
              <div className="application-field">
                <label htmlFor="serviceNeeds">What dispatch support are you looking for? *</label>
                <textarea id="serviceNeeds" placeholder="Tell us about your operation, priorities, and the support you want to discuss." {...form.register('serviceNeeds')} data-testid="input-service-needs" />
                <span className="field-hint">10–3,000 characters</span>
                {form.formState.errors.serviceNeeds && <span className="field-hint" role="alert">{form.formState.errors.serviceNeeds.message}</span>}
              </div>
              <div className="form-section-label"><span>03</span> Application contact permission</div>
              <div className="safety-ack">
                <input id="applicationConsent" type="checkbox" {...form.register('applicationConsent')} data-testid="checkbox-application-contact-consent" />
                <label htmlFor="applicationConsent">
                  By checking this box, I ask 2 Worlds Dispatching LLC to review this application and contact me about it using the email address on my account or the phone number I provide. This is not consent to promotional messages. I have read the Privacy Policy and Terms and Conditions.
                </label>
              </div>
              <p className="field-hint">
                You may withdraw this application request by contacting <a href="mailto:info@2worldsdispatch.com">info@2worldsdispatch.com</a>. We do not currently send promotional messages.
              </p>
              {form.formState.errors.applicationConsent && <p className="safety-ack-error" role="alert" data-testid="error-application-contact-consent">{form.formState.errors.applicationConsent.message}</p>}
              <div className="form-section-label"><span>04</span> Safety acknowledgment</div>
              <div className="safety-ack">
                <input id="safetyAcknowledged" type="checkbox" {...form.register('safetyAcknowledged')} data-testid="input-safety-acknowledgment" />
                <label htmlFor="safetyAcknowledged">{safetyStatement}</label>
              </div>
              {form.formState.errors.safetyAcknowledged && <p className="safety-ack-error" role="alert" data-testid="error-safety-acknowledgment">{form.formState.errors.safetyAcknowledged.message}</p>}
              <p className="field-hint">This acknowledgment is separate from a dispatch-services agreement and does not waive, transfer, or limit legal duties.</p>
              {submitted && <div className="app-feedback success" role="status" data-testid="status-application-success">Application received. You can follow its review status in your submissions.</div>}
              {submitError && <div className="app-feedback error" role="alert" data-testid="status-application-error">{submitError}</div>}
              <button className="app-submit" type="submit" disabled={submitApplication.isPending} data-testid="button-submit-application">
                {submitApplication.isPending ? 'Submitting application…' : 'Submit application'} <ArrowRight size={15} aria-hidden="true" />
              </button>
            </form>
          </Form>
        </section>

        <section className="account-panel" aria-labelledby="submitted-applications-title">
          <div className="account-panel-head">
            <div><h2 id="submitted-applications-title">Your applications</h2><p>Review status and submitted details at a glance.</p></div>
            <ClipboardList size={20} strokeWidth={1.7} aria-hidden="true" />
          </div>
          <div className="application-list" aria-live="polite">
            {applicationsQuery.isLoading && <div aria-label="Loading applications" data-testid="loading-applications"><div className="skeleton-block" /><div className="skeleton-block" /></div>}
            {applicationsQuery.isError && <div className="app-feedback error" role="alert" data-testid="status-applications-error">
              We couldn’t load your applications. <button type="button" className="inline-retry" onClick={() => applicationsQuery.refetch()} data-testid="button-retry-applications">Try again</button>
            </div>}
            {!applicationsQuery.isLoading && !applicationsQuery.isError && applicationsQuery.data?.length === 0 && <div className="empty-applications" data-testid="empty-applications">
              <div className="empty-applications-mark"><ShieldCheck size={19} aria-hidden="true" /></div>
              <h3>No applications yet</h3>
              <p>When you submit your operation details, they’ll appear here with their current review status.</p>
            </div>}
            {applicationsQuery.data?.map((application) => <ApplicationCard key={application.id} application={application} />)}
          </div>
          <div className="account-panel-head account-email-note">
            <div><p>Signed in as</p><strong data-testid="text-account-email">{user?.primaryEmailAddress?.emailAddress ?? 'Your account'}</strong></div>
          </div>
        </section>
      </div>
      <p className="account-backlink"><Link href="/">Return to 2Worlds Dispatch</Link></p>
    </main>
  </AccountShell>;
}
