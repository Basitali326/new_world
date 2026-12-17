import './_group.css';

export function NoGallery() {
  return (
    <div className="dispatch-preview">
      <section className="truck-banner" aria-labelledby="truck-banner-title">
        <div className="wrap truck-banner-copy">
          <div>
            <div className="eyebrow">Load board to loading dock</div>
            <h2 id="truck-banner-title">Keep the freight moving.</h2>
          </div>
          <p>
            From searching posted loads to confirming pickup windows, dispatch is a
            chain of small details. We talk through each link with you before the
            wheels turn.
          </p>
          <a className="btn-primary" href="#contact-form">
            Start a conversation <span aria-hidden="true">→</span>
          </a>
        </div>
        <div className="truck-road" aria-hidden="true">
          <div className="truck-skyline" />
          <img
            className="truck-mover"
            src="/__mockup/images/truck-side.png"
            alt=""
            width="900"
            height="213"
          />
          <div className="road-surface">
            <span className="road-line" />
          </div>
        </div>
      </section>

      <section className="inquiry-section" id="contact-form" aria-labelledby="inquiry-title">
        <div className="wrap inquiry-layout">
          <div className="inquiry-intro">
            <div className="eyebrow">Talk with 2Worlds Dispatch</div>
            <h2 id="inquiry-title">Tell us what you’re looking for.</h2>
            <p>
              Share a few details about your operation or question. The inquiry form
              now follows the truck banner directly, without the three-photo row.
            </p>
            <p className="inquiry-email">
              Email: <a href="mailto:info@2worldsdispatch.com">info@2worldsdispatch.com</a>
            </p>
          </div>
          <div className="inquiry-form">
            <div className="inquiry-fields">
              <div className="inquiry-field">
                <label htmlFor="preview-name">Your name</label>
                <input id="preview-name" placeholder="Name" />
              </div>
              <div className="inquiry-field">
                <label htmlFor="preview-email">Email address</label>
                <input id="preview-email" placeholder="you@example.com" />
              </div>
            </div>
            <label className="inquiry-consent">
              <input type="checkbox" />
              <span>
                I ask 2Worlds Dispatch to use my details to respond to this inquiry.
              </span>
            </label>
            <div className="inquiry-submit-row">
              <a className="btn-primary" href="mailto:info@2worldsdispatch.com">
                Open email to send <span aria-hidden="true">→</span>
              </a>
              <p className="preview-caption">
                The live form remains unchanged; this preview shows its position after
                the removed photo row.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
