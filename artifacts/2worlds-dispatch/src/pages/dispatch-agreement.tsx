import { Download, FileText, ShieldCheck } from 'lucide-react';
import { PagePhotoGallery } from '@/components/page-photo-gallery';

const downloadsBase = `${import.meta.env.BASE_URL.replace(/\/$/, '')}/downloads`;

function DownloadLink({
  file,
  label,
}: {
  file: string;
  label: string;
}) {
  return (
    <a
      className="btn-primary document-download-link"
      href={`${downloadsBase}/${file}`}
      download
      data-testid={`download-${file}`}
    >
      <Download aria-hidden="true" size={17} />
      {label}
    </a>
  );
}

export default function DispatchAgreementPage() {
  return (
    <div className="dispatch-agreement-page">
      <section className="page-hero">
        <div className="wrap page-intro agreement-page-intro">
          <div className="eyebrow dark">Legal documents</div>
          <h1>Draft agreements and safety acknowledgment.</h1>
          <p>
            Download the current drafts. The owner supplied some business terms
            and reports that counsel reviewed an earlier version. Key details
            remain open, so qualified U.S. transportation counsel must review this
            revision and the actual arrangement before anyone signs or relies on it.
          </p>
        </div>
      </section>

      <PagePhotoGallery label="Freight documents and coordination" photos={[
        { src: '/images/truck-loading-dock.jpg', alt: 'Freight being coordinated at a distribution center dock' },
        { src: '/images/flatbed-truck.jpg', alt: 'A flatbed truck carrying secured steel freight' },
        { src: '/images/logistics-warehouse.jpg', alt: 'Freight staged across a logistics warehouse' },
      ]} />

      <section className="section section-white">
        <div className="wrap">
          <div className="document-download-grid">
            <article className="document-download-card">
              <div className="document-card-icon"><FileText aria-hidden="true" /></div>
              <p className="eyebrow dark">Dispatch services</p>
              <h2>Dispatch services agreement draft</h2>
              <p>
              The cover page includes the owner-confirmed Colorado formation
              state, Boulder County location, long- and short-haul service
              category, and percentage-based fee model. It keeps unresolved
              address, fee calculation, authority, cancellation, insurance, and
              venue details clearly marked. The standard Bonterms Professional
              Services Agreement v1.2 terms are reproduced unchanged under CC BY 4.0.
              </p>
              <div className="document-download-actions">
                <DownloadLink file="dispatch-services-agreement-draft.pdf" label="Download PDF" />
                <DownloadLink file="dispatch-services-agreement-draft.docx" label="Download editable Word" />
              </div>
            </article>

            <article className="document-download-card">
              <div className="document-card-icon"><ShieldCheck aria-hidden="true" /></div>
              <p className="eyebrow dark">Road safety</p>
              <h2>Safety acknowledgment draft</h2>
              <p>
                This separate acknowledgment reinforces that applicable safety
                duties remain in force. It is not a dispatch agreement, waiver,
                electronic signature, compliance checklist, or certification.
              </p>
              <div className="document-download-actions">
                <DownloadLink file="safety-acknowledgment-draft.pdf" label="Download PDF" />
                <DownloadLink file="safety-acknowledgment-draft.docx" label="Download editable Word" />
              </div>
            </article>
          </div>

          <aside className="document-review-note">
            <strong>Before using either document</strong>
            <p>
              Complete every remaining bracketed field and have counsel review
              the actual dispatch arrangement, legal roles, operating authority,
              scope, compensation, safety responsibilities, and applicable state law.
              Downloading or viewing a file does not sign an agreement or create an
              electronic signature.
            </p>
            <a
              href="https://bonterms.com/forms/professional-services-agreement-v1-2"
              target="_blank"
              rel="noreferrer"
            >
              Review the Bonterms source and license
            </a>
          </aside>
        </div>
      </section>
    </div>
  );
}
