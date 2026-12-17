import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Link } from 'wouter';
import { ArrowLeft, ClipboardCheck, RotateCw } from 'lucide-react';
import {
  getListStaffApplicationsQueryKey,
  getListStaffSmsConsentsQueryKey,
  useListStaffSmsConsents,
  useListStaffApplications,
  useUpdateStaffApplication,
  type ApplicationStatus,
  type StaffDispatchApplication,
} from '@workspace/api-client-react';
import { AccountShell } from '@/components/account-shell';
import { PagePhotoGallery } from '@/components/page-photo-gallery';

const statuses: ApplicationStatus[] = ['submitted', 'reviewing', 'needs_information', 'approved', 'declined'];
const statusText = (status: ApplicationStatus) => status.replaceAll('_', ' ').replace(/\b\w/g, (letter) => letter.toUpperCase());
const dateText = (value: string) => new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(value));

function StaffApplicationCard({
  application,
  onSave,
  isSaving,
}: {
  application: StaffDispatchApplication;
  onSave: (id: number, status: ApplicationStatus, staffNote: string) => void;
  isSaving: boolean;
}) {
  const [status, setStatus] = useState<ApplicationStatus>(application.status);
  const [staffNote, setStaffNote] = useState(application.staffNote ?? '');
  return <article className="account-panel staff-card" data-testid={`staff-application-${application.id}`}>
    <div className="staff-card-head">
      <div><h2 data-testid={`text-staff-business-${application.id}`}>{application.businessName}</h2><p>Submitted {dateText(application.createdAt)} · Updated {dateText(application.updatedAt)}</p></div>
      <span className={`status-pill status-${application.status}`} data-testid={`status-staff-application-${application.id}`}>{statusText(application.status)}</span>
    </div>
    <dl className="staff-card-grid">
      <div><dt>Contact</dt><dd>{application.contactName}</dd></div>
      <div><dt>Email</dt><dd>{application.email}</dd></div>
      <div><dt>Phone</dt><dd>{application.phone}</dd></div>
      <div><dt>Operating state</dt><dd>{application.operatingState}</dd></div>
      <div><dt>Equipment</dt><dd>{application.equipmentType}</dd></div>
      <div><dt>DOT / MC</dt><dd>{[application.dotNumber && `DOT ${application.dotNumber}`, application.mcNumber && `MC ${application.mcNumber}`].filter(Boolean).join(' · ') || 'Not provided'}</dd></div>
      <div><dt>Preferred lanes</dt><dd>{application.preferredLanes}</dd></div>
      <div><dt>Support requested</dt><dd>{application.serviceNeeds}</dd></div>
      <div><dt>Safety acknowledgment</dt><dd>{application.safetyAcknowledgmentVersion} · {dateText(application.safetyAcknowledgedAt)}</dd></div>
    </dl>
    <div className="staff-review">
      <div>
        <label htmlFor={`staff-status-${application.id}`}>Review status</label>
        <select id={`staff-status-${application.id}`} value={status} onChange={(event) => setStatus(event.target.value as ApplicationStatus)} data-testid={`select-staff-status-${application.id}`}>
          {statuses.map((item) => <option key={item} value={item}>{statusText(item)}</option>)}
        </select>
      </div>
      <div>
        <label htmlFor={`staff-note-${application.id}`}>Internal review note</label>
        <textarea id={`staff-note-${application.id}`} className="staff-note" value={staffNote} maxLength={2000} onChange={(event) => setStaffNote(event.target.value)} placeholder="Add a note for the review team" data-testid={`input-staff-note-${application.id}`} />
      </div>
      <button className="app-submit" type="button" disabled={isSaving} onClick={() => onSave(application.id, status, staffNote)} data-testid={`button-save-review-${application.id}`}>
        {isSaving ? 'Saving…' : 'Save review'}
      </button>
    </div>
  </article>;
}

export default function StaffApplicationsPage() {
  const queryClient = useQueryClient();
  const applicationsQuery = useListStaffApplications({ query: { queryKey: getListStaffApplicationsQueryKey() } });
  const smsConsentsQuery = useListStaffSmsConsents({ query: { queryKey: getListStaffSmsConsentsQueryKey() } });
  const updateApplication = useUpdateStaffApplication();
  const [savingId, setSavingId] = useState<number | null>(null);
  const [feedback, setFeedback] = useState('');
  const [filter, setFilter] = useState<ApplicationStatus | 'all'>('all');

  const saveReview = (id: number, status: ApplicationStatus, staffNote: string) => {
    setSavingId(id);
    setFeedback('');
    updateApplication.mutate({ id, data: { status, staffNote: staffNote || null } }, {
      onSuccess: async () => {
        setFeedback('Review update saved.');
        await queryClient.invalidateQueries({ queryKey: getListStaffApplicationsQueryKey() });
      },
      onError: () => setFeedback('The review update could not be saved. Please try again.'),
      onSettled: () => setSavingId(null),
    });
  };
  const allApplications = applicationsQuery.data ?? [];
  const visibleApplications = filter === 'all' ? allApplications : allApplications.filter((item) => item.status === filter);
  const errorMessage = applicationsQuery.error
    ? 'Review applications could not be loaded. Your access and availability are determined by the server. If this persists, contact your workspace administrator.'
    : '';

  return <AccountShell>
    <main className="account-main">
      <div className="account-heading">
        <div><div className="account-eyebrow">2Worlds Dispatch · Staff</div><h1>Application review</h1><p>Review carrier details, update the application stage, and leave an internal note for the team.</p></div>
        <Link className="staff-back-link" href="/account"><ArrowLeft size={15} aria-hidden="true" /> Account workspace</Link>
      </div>
      <PagePhotoGallery compact label="Dispatch review workspace freight images" photos={[
        { src: '/images/load-board-screen.jpg', alt: 'A freight load board beside a route map' },
        { src: '/images/logistics-warehouse.jpg', alt: 'Freight staged across a logistics warehouse' },
        { src: '/images/semi-trucks-highway.jpg', alt: 'Two semi-trucks traveling along a highway at sunset' },
      ]} />
      <section aria-label="Application review queue">
        <div className="staff-queue-head">
          <div><div className="account-eyebrow">Review queue</div><h2 data-testid="text-staff-application-count">{applicationsQuery.isLoading ? 'Loading applications' : `${allApplications.length} ${allApplications.length === 1 ? 'application' : 'applications'}`}</h2></div>
          <div className="staff-toolbar">
            <label className="sr-only" htmlFor="staff-filter">Filter by status</label>
            <select id="staff-filter" value={filter} onChange={(event) => setFilter(event.target.value as ApplicationStatus | 'all')} data-testid="select-staff-filter">
              <option value="all">All statuses</option>{statuses.map((status) => <option key={status} value={status}>{statusText(status)}</option>)}
            </select>
            <button className="staff-refresh" type="button" onClick={() => applicationsQuery.refetch()} disabled={applicationsQuery.isFetching} data-testid="button-refresh-staff-applications"><RotateCw size={15} aria-hidden="true" /> Refresh</button>
          </div>
        </div>
        {feedback && <div className={`app-feedback ${feedback.startsWith('The') ? 'error' : 'success'}`} role={feedback.startsWith('The') ? 'alert' : 'status'} data-testid="status-staff-review-feedback">{feedback}</div>}
        {applicationsQuery.isLoading && <div className="staff-board" aria-label="Loading review queue" data-testid="loading-staff-applications"><div className="skeleton-block" /><div className="skeleton-block" /></div>}
        {applicationsQuery.isError && <div className="staff-access-note" role="alert" data-testid="status-staff-applications-error">
          <strong>Review queue unavailable</strong><p>{errorMessage}</p>
          <button type="button" className="staff-retry" onClick={() => applicationsQuery.refetch()} data-testid="button-retry-staff-applications">Try loading again</button>
        </div>}
        {!applicationsQuery.isLoading && !applicationsQuery.isError && visibleApplications.length === 0 && <div className="empty-applications" data-testid="empty-staff-applications">
          <div className="empty-applications-mark"><ClipboardCheck size={19} aria-hidden="true" /></div>
          <h3>{allApplications.length === 0 ? 'No applications to review' : 'No applications in this status'}</h3>
          <p>{allApplications.length === 0 ? 'New carrier applications will appear in this queue.' : 'Choose another status filter to see more of the review queue.'}</p>
        </div>}
        <div className="staff-board">
          {visibleApplications.map((application) => <StaffApplicationCard key={application.id} application={application} onSave={saveReview} isSaving={savingId === application.id} />)}
        </div>
      </section>
      <section className="account-panel sms-audit-panel" aria-labelledby="sms-audit-title">
        <div className="account-panel-head">
          <div>
            <div className="account-eyebrow">Consent audit</div>
            <h2 id="sms-audit-title">SMS opt-in records</h2>
            <p>Only affirmative, optional SMS opt-ins are listed. This website does not send SMS yet.</p>
          </div>
          <button className="staff-refresh" type="button" onClick={() => smsConsentsQuery.refetch()} disabled={smsConsentsQuery.isFetching} data-testid="button-refresh-sms-consents">
            <RotateCw size={15} aria-hidden="true" /> Refresh
          </button>
        </div>
        {smsConsentsQuery.isLoading && <div className="staff-board" aria-label="Loading SMS consent records" data-testid="loading-sms-consents"><div className="skeleton-block" /></div>}
        {smsConsentsQuery.isError && <div className="staff-access-note" role="alert" data-testid="status-sms-consents-error">
          SMS consent records could not be loaded. Check staff access and try again.
          <button type="button" className="staff-retry" onClick={() => smsConsentsQuery.refetch()} data-testid="button-retry-sms-consents">Try loading again</button>
        </div>}
        {!smsConsentsQuery.isLoading && !smsConsentsQuery.isError && (smsConsentsQuery.data?.length ?? 0) === 0 && <div className="empty-applications" data-testid="empty-sms-consents">
          <h3>No SMS opt-ins recorded</h3>
          <p>Users who check the optional SMS consent box will appear here with the exact wording and timestamp.</p>
        </div>}
        <div className="staff-board">
          {smsConsentsQuery.data?.map((record) => <article className="account-panel sms-consent-record" key={record.id} data-testid={`sms-consent-record-${record.id}`}>
            <div className="staff-card-head">
              <div><h3>{record.name}</h3><p>{record.source === 'inquiry' ? 'Website inquiry' : 'Carrier application'} · {new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(record.consentedAt))}</p></div>
              <span className="sms-consent-version">{record.consentVersion}</span>
            </div>
            <dl className="staff-card-grid">
              <div><dt>Phone</dt><dd>{record.phone}</dd></div>
              <div><dt>Email</dt><dd>{record.email}</dd></div>
              <div><dt>Message purpose</dt><dd>{record.purpose}</dd></div>
            </dl>
            <details className="sms-consent-wording">
              <summary>View exact consent text</summary>
              <p>{record.consentText}</p>
            </details>
          </article>)}
        </div>
      </section>
    </main>
  </AccountShell>;
}
