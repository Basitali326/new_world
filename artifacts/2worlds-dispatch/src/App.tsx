import { useEffect, useRef, useState, type ReactNode } from 'react';
import { QueryClient, QueryClientProvider, useQueryClient } from '@tanstack/react-query';
import { ClerkProvider, SignIn, SignUp, useClerk, useUser } from '@clerk/react';
import { publishableKeyFromHost } from '@clerk/react/internal';
import { shadcn } from '@clerk/themes';
import { ErrorBoundary } from '@/components/error-boundary';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import NotFound from '@/pages/not-found';
import { Redirect, Route, Switch, Link, useLocation, Router as WouterRouter } from 'wouter';
import { ArrowRight, Check, Menu, X, Plus } from 'lucide-react';
import { InquiryForm } from '@/components/inquiry-form';
import AccountPage from '@/pages/account';
import StaffApplicationsPage from '@/pages/staff-applications';
import DispatchAgreementPage from '@/pages/dispatch-agreement';
import { PagePhotoGallery } from '@/components/page-photo-gallery';

const queryClient = new QueryClient();
const clerkPubKey = publishableKeyFromHost(
  window.location.hostname,
  import.meta.env.VITE_CLERK_PUBLISHABLE_KEY,
);
const clerkProxyUrl = import.meta.env.VITE_CLERK_PROXY_URL;
const basePath = import.meta.env.BASE_URL.replace(/\/$/, '');
const logoAsset = `${basePath}/2worlds-logo-latest.png`;

function stripBase(path: string): string {
  return basePath && path.startsWith(basePath)
    ? path.slice(basePath.length) || '/'
    : path;
}

if (!clerkPubKey) {
  throw new Error('Missing VITE_CLERK_PUBLISHABLE_KEY in .env file');
}

const clerkAppearance = {
  theme: shadcn,
  cssLayerName: 'clerk',
  options: {
    logoPlacement: 'inside' as const,
    logoLinkUrl: basePath || '/',
    logoImageUrl: `${window.location.origin}${logoAsset}`,
  },
  variables: {
    colorPrimary: '#f7b500',
    colorForeground: '#252a33',
    colorMutedForeground: '#626a75',
    colorDanger: '#665b3a',
    colorBackground: '#ffffff',
    colorInput: '#ffffff',
    colorInputForeground: '#252a33',
    colorNeutral: '#252a33',
    fontFamily: "'DM Sans', sans-serif",
    borderRadius: '999px',
  },
  elements: {
    rootBox: 'w-full max-w-full flex justify-center px-4 sm:px-0',
    cardBox: 'bg-white rounded-2xl w-full max-w-[440px] overflow-hidden',
    card: '!shadow-none !border-0 !bg-transparent !rounded-none',
    footer: '!shadow-none !border-0 !bg-transparent !rounded-none',
    headerTitle: 'text-[#252a33] font-bold',
    headerSubtitle: 'text-[#626a75]',
    socialButtonsBlockButtonText: 'text-[#252a33] font-semibold',
    formFieldLabel: 'text-[#343b45] font-semibold',
    footerActionLink: 'text-[#6f5300] font-semibold',
    footerActionText: 'text-[#626a75]',
    dividerText: 'text-[#626a75]',
    identityPreviewEditButton: 'text-[#6f5300]',
    formFieldSuccessText: 'text-[#414853]',
    alertText: 'text-[#3f3a31]',
    logoBox: 'mb-3',
    logoImage: 'h-auto w-[190px]',
    socialButtonsBlockButton: 'rounded-full border-[#d9dee5] bg-white hover:bg-[#fafbfc]',
    formButtonPrimary: 'rounded-full bg-[#f7b500] text-[#252a33] shadow-none hover:bg-[#e8aa00]',
    formFieldInput: 'rounded-lg border-[#d9dee5] bg-white text-[#252a33]',
    footerAction: 'text-[#626a75]',
    dividerLine: 'bg-[#e5e7eb]',
    alert: 'rounded-lg border-[#ead69a] bg-[#fff8e5]',
    otpCodeFieldInput: 'rounded-lg border-[#d9dee5] text-[#252a33]',
    formFieldRow: 'text-[#343b45]',
    main: 'text-[#252a33]',
  },
};

const navItems = [
  { href: '/', label: 'Home' },
  { href: '/about', label: 'About' },
  { href: '/services', label: 'Services' },
  { href: '/owner-operators', label: 'Owner-Operators' },
  { href: '/carriers', label: 'Carriers' },
  { href: '/how-it-works', label: 'How it works' },
  { href: '/faq', label: 'FAQ' },
];

const legalNavItems = [
  { href: '/privacy-policy', label: 'Privacy Policy' },
  { href: '/terms-and-conditions', label: 'Terms & Conditions' },
  { href: '/dispatch-agreement', label: 'Agreement drafts' },
];

function Brand() {
  return <Link href="/" className="brand" aria-label="2Worlds Dispatch home">
    <img className="brand-logo" src={logoAsset} alt="" />
  </Link>;
}

function Header() {
  const [location] = useLocation();
  const [open, setOpen] = useState(false);
  const { isLoaded, isSignedIn } = useUser();
  const { signOut } = useClerk();
  useEffect(() => setOpen(false), [location]);
  return <>
    <div className="topline"><span /> Clear dispatch support for the work ahead</div>
    <header className="nav">
      <div className="wrap nav-inner">
        <Brand />
        <nav id="site-navigation" className={`nav-links ${open ? 'open' : ''}`} aria-label="Main navigation">
          {navItems.map((item) => <Link key={item.href} href={item.href} aria-current={location === item.href ? 'page' : undefined} data-testid={`link-nav-${item.label.toLowerCase().replaceAll(' ', '-')}`}>{item.label}</Link>)}
          <Link href="/contact" aria-current={location === '/contact' ? 'page' : undefined} data-testid="link-nav-contact">Contact</Link>
          <details className="nav-more" key={location}>
            <summary aria-label="Open legal pages">Legal</summary>
            <div className="nav-more-menu">
              {legalNavItems.map((item) => <Link key={item.href} href={item.href} aria-current={location === item.href ? 'page' : undefined}>{item.label}</Link>)}
            </div>
          </details>
          {isLoaded && <Link className="nav-session-link" href={isSignedIn ? '/account' : '/sign-in'} data-testid="link-nav-account">{isSignedIn ? 'My account' : 'Sign in'}</Link>}
          {isLoaded && !isSignedIn && <Link className="nav-session-link" href="/sign-up" data-testid="link-nav-sign-up">Create account</Link>}
          {isLoaded && isSignedIn && <button className="nav-session-action" type="button" onClick={() => signOut({ redirectUrl: basePath || '/' })} data-testid="button-nav-sign-out">Sign out</button>}
        </nav>
        <Link className="nav-cta" href="/contact" data-testid="link-header-contact">Talk with us <ArrowRight aria-hidden="true" /></Link>
         {isLoaded && (isSignedIn
           ? <div className="site-auth-links"><Link href="/account" data-testid="link-header-account">My account</Link><button type="button" onClick={() => signOut({ redirectUrl: basePath || '/' })} data-testid="button-header-sign-out">Sign out</button></div>
           : <div className="site-auth-links site-auth-public"><Link className="site-sign-in" href="/sign-in" data-testid="link-header-sign-in">Sign in</Link><Link className="site-sign-up" href="/sign-up" data-testid="link-header-sign-up">Create account</Link></div>)}
        <button className="menu-toggle" aria-label={open ? 'Close navigation menu' : 'Open navigation menu'} aria-expanded={open} aria-controls="site-navigation" onClick={() => setOpen((value) => !value)} data-testid="button-mobile-menu">{open ? <X size={19} /> : <Menu size={19} />}</button>
      </div>
    </header>
  </>;
}

function Meta({ title, description }: { title: string; description: string }) {
  useEffect(() => {
    document.title = title;
    const setMeta = (
      attribute: 'name' | 'property',
      key: string,
      content: string,
    ) => {
      let meta = document.querySelector<HTMLMetaElement>(
        `meta[${attribute}="${key}"]`,
      );
      if (!meta) {
        meta = document.createElement('meta');
        meta.setAttribute(attribute, key);
        document.head.appendChild(meta);
      }
      meta.content = content;
    };

    setMeta('name', 'description', description);
    setMeta('property', 'og:title', title);
    setMeta('property', 'og:description', description);
    setMeta('name', 'twitter:title', title);
    setMeta('name', 'twitter:description', description);

    if (['www.2worldsdispatch.com', '2worldsdispatch.com'].includes(window.location.hostname)) {
      const canonicalUrl = new URL(window.location.pathname, 'https://www.2worldsdispatch.com');
      let canonical = document.querySelector<HTMLLinkElement>(
        'link[rel="canonical"]',
      );
      if (!canonical) {
        canonical = document.createElement('link');
        canonical.rel = 'canonical';
        document.head.appendChild(canonical);
      }
      canonical.href = canonicalUrl.href;
      setMeta('property', 'og:url', canonicalUrl.href);
      const socialImage = new URL('/images/semi-trucks-highway.jpg', 'https://www.2worldsdispatch.com').href;
      setMeta('property', 'og:image', socialImage);
      setMeta('name', 'twitter:image', socialImage);
    }
  }, [title, description]);
  return null;
}

function Footer() {
  return <>
    <section className="cta-band">
      <div className="wrap cta-inner">
        <h2>Have a dispatch question? Start with a conversation.</h2>
        <Link href="/contact" className="btn-primary" data-testid="link-footer-cta">Explore a dispatch fit <ArrowRight aria-hidden="true" /></Link>
      </div>
    </section>
    <footer className="footer">
      <div className="wrap">
        <div className="footer-top">
          <div><Brand /><p className="footer-about">Freight plans can change quickly. We help owner-operators and carriers talk through dispatch support, responsibilities, and the details that matter before work begins.</p></div>
          <div><h4>Explore</h4><div className="footer-links">{navItems.map((item) => <Link key={item.href} href={item.href}>{item.label}</Link>)}</div></div>
          <div><h4>Legal</h4><div className="footer-links">{legalNavItems.map((item) => <Link key={item.href} href={item.href}>{item.label}</Link>)}</div></div>
          <div><h4>Get in touch</h4><div className="footer-links"><Link href="/contact">Contact &amp; quote information</Link><a href="mailto:info@2worldsdispatch.com">info@2worldsdispatch.com</a><Link href="/">www.2worldsdispatch.com</Link></div></div>
        </div>
        <div className="footer-bottom"><span>© {new Date().getFullYear()} 2Worlds Dispatch</span><Link href="/">www.2worldsdispatch.com</Link></div>
      </div>
    </footer>
  </>;
}

function TruckBanner() {
  return <section className="truck-banner" aria-labelledby="truck-banner-title">
    <div className="wrap truck-banner-copy">
      <div><Eyebrow dark>Load board to loading dock</Eyebrow><h2 id="truck-banner-title">Keep the freight moving.</h2></div>
      <p>From searching posted loads to confirming pickup windows, dispatch is a chain of small details. We talk through each link with you before the wheels turn.</p>
      <Link className="btn-primary" href="/contact" data-testid="link-banner-contact">Start a conversation <ArrowRight aria-hidden="true" /></Link>
    </div>
    <div className="truck-road" aria-hidden="true">
      <div className="truck-skyline" />
      <div className="truck-mover-wrap">
        <img className="truck-mover" src="/images/truck-side.png" alt="" width={900} height={213} loading="lazy" decoding="async" />
        <img className="truck-banner-logo" src={logoAsset} alt="" />
      </div>
      <div className="road-surface"><span className="road-line" /></div>
    </div>
  </section>;
}

function Layout({ children }: { children: ReactNode }) {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;

    const root = document.querySelector('.site-shell');
    if (!root) return;

    const targets = root.querySelectorAll<HTMLElement>(
      '.section-head, .number-card, .split-photo, .split-copy, .load-board-card, .service-row, .process-card, .faq-item, .contact-note, .contact-placeholder, .step, .image-strip > img, .strip-panel, .page-intro, .truck-banner-copy, .cta-inner, .inquiry-intro, .inquiry-form',
    );
    if (!targets.length) return;

    const observer = new IntersectionObserver((entries, currentObserver) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        (entry.target as HTMLElement).classList.add('is-revealed');
        currentObserver.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    targets.forEach((target, index) => {
      target.style.setProperty('--reveal-delay', `${Math.min(index % 4, 3) * 65}ms`);
      target.classList.add('scroll-reveal');
      observer.observe(target);
    });

    return () => observer.disconnect();
  }, []);

  return <div className="site-shell"><Header /><main>{children}<TruckBanner /><InquiryForm /></main><Footer /></div>;
}

function LoadBoardGallery() {
  return <section className="section section-white load-board">
    <div className="wrap">
      <div className="section-head">
        <div><Eyebrow dark>Behind the load board</Eyebrow><h2>Where the next load starts.</h2></div>
        <p>Posted loads, lane rates, and route maps can change by the hour. Talk through how you want loads compared, which details matter most, and how decisions get confirmed with you.</p>
      </div>
      <div className="load-board-grid">
        <figure className="load-board-card load-board-wide"><img src="/images/load-board-screen.jpg" alt="A load board screen listing origins, destinations, miles, and rates beside a route map" loading="lazy" decoding="async" /><figcaption><strong>Compare posted loads</strong>Origin, destination, miles, and rate side by side.</figcaption></figure>
        <figure className="load-board-card"><img src="/images/load-board-dispatcher.jpg" alt="A dispatcher wearing a headset reviewing load listings on two monitors" loading="lazy" decoding="async" /><figcaption><strong>Coordinate the details</strong>Calls, confirmations, and questions handled as agreed.</figcaption></figure>
        <figure className="load-board-card"><img src="/images/dispatch-route-map.jpg" alt="A tablet mounted in a truck cab showing a route map across the United States" loading="lazy" decoding="async" /><figcaption><strong>Keep the route in view</strong>Trip details organized from pickup to delivery.</figcaption></figure>
      </div>
      <Link className="arrow-link" href="/services" data-testid="link-load-board-services">Review dispatch support areas <ArrowRight /></Link>
    </div>
  </section>;
}

function Eyebrow({ children, dark = false }: { children: ReactNode; dark?: boolean }) {
  return <div className={`eyebrow${dark ? ' dark' : ''}`}>{children}</div>;
}

function Home() {
  return <Layout>
    <Meta title="2Worlds Dispatch | Freight dispatch support" description="Practical freight dispatch support for owner-operators and carriers, with clear service scope, communication, and process details." />
    <section className="hero">
      <div className="hero-image" role="img" aria-label="Freight truck traveling along an open mountain highway" />
      <div className="wrap hero-content">
        <Eyebrow>Freight dispatch, made clearer</Eyebrow>
        <h1>Keep your focus<br />on the <em>road ahead.</em></h1>
        <p className="hero-copy">Loads, schedules, and updates can all demand attention at once. 2Worlds Dispatch offers practical freight-dispatch support for owner-operators and carriers, with the scope and expectations discussed before work begins.</p>
        <div className="hero-actions">
          <Link className="btn-primary" href="/services" data-testid="link-hero-services">See how we can support <ArrowRight aria-hidden="true" /></Link>
          <Link className="text-link" href="/how-it-works" data-testid="link-hero-process">How it works <ArrowRight aria-hidden="true" /></Link>
        </div>
      </div>
      <div className="hero-note"><strong>Owner-operators &amp; carriers</strong>Dispatch support, built around the work.</div>
    </section>

    <section className="section section-warm">
      <div className="wrap">
        <div className="section-head">
          <div><Eyebrow dark>Start with your operation</Eyebrow><h2>Know what support includes.</h2></div>
          <p>There is no single setup that works for every carrier. Talk through your equipment, preferences, and the parts of dispatch you want help coordinating.</p>
        </div>
        <div className="number-grid">
          <article className="number-card"><span className="index">01 / YOUR NEEDS</span><h3>Talk through your setup</h3><p>Share the equipment you run, your availability, and what you are looking for.</p></article>
          <article className="number-card"><span className="index">02 / THE SCOPE</span><h3>Agree on the details</h3><p>Discuss responsibilities, communication, and fees before deciding to work together.</p></article>
          <article className="number-card"><span className="index">03 / NEXT STEPS</span><h3>Keep expectations clear</h3><p>Make sure everyone understands the arrangement before any dispatch work begins.</p></article>
        </div>
      </div>
    </section>

    <section className="section section-white">
      <div className="wrap split">
        <div className="split-photo"><img src="/images/flatbed-truck.jpg" alt="A flatbed truck secured with steel freight at a freight yard" loading="lazy" decoding="async" /><div className="photo-tag">Support for the road ahead</div></div>
        <div className="split-copy">
          <Eyebrow dark>A practical partner</Eyebrow>
          <h2>Dispatch should fit the way you run.</h2>
          <p>Every operation has its own priorities. A useful conversation starts with what you run, what you want help with, and what responsibilities belong to each side.</p>
          <ul className="check-list">
          <li><span className="check"><Check /></span>Scope and fees discussed before work begins</li>
          <li><span className="check"><Check /></span>Communication expectations agreed in advance</li>
          <li><span className="check"><Check /></span>Questions answered before you decide</li>
          </ul>
          <Link className="arrow-link" href="/about" data-testid="link-home-about">Get to know 2Worlds <ArrowRight /></Link>
        </div>
      </div>
    </section>

    <LoadBoardGallery />

    <section className="image-strip">
      <img src="/images/truck-loading-dock.jpg" alt="Semi-truck trailers backed into a distribution center loading dock" loading="lazy" decoding="async" />
      <div className="strip-panel"><Eyebrow dark>Built on communication</Eyebrow><h2>Less guesswork.<br />More shared context.</h2><p>From your first conversation to the day-to-day details, a good working relationship starts with knowing what to expect.</p><Link className="arrow-link" href="/how-it-works">See the process <ArrowRight /></Link></div>
    </section>

    <section className="section section-dark">
      <div className="wrap">
        <Eyebrow>From first conversation to the road</Eyebrow>
        <div className="section-head"><h2>A straightforward<br />way to get started.</h2><p>Ask questions, review the working details, and move forward only if the arrangement makes sense to you.</p></div>
        <div className="steps">
          <article className="step"><span className="step-no">01 — CONNECT</span><h3>Start a conversation</h3><p>Share what you run, what you are looking for, and what matters in a dispatch relationship.</p></article>
          <article className="step"><span className="step-no">02 — ALIGN</span><h3>Discuss the details</h3><p>Talk through expectations, availability, communication, and whether the fit makes sense.</p></article>
          <article className="step"><span className="step-no">03 — AGREE</span><h3>Set up the basics</h3><p>Confirm the arrangement and any needed information before work begins.</p></article>
          <article className="step"><span className="step-no">04 — COORDINATE</span><h3>Work in step</h3><p>Keep the conversation open as plans and priorities move along with the freight.</p></article>
        </div>
      </div>
    </section>
  </Layout>;
}

function PageHero({ label, title, copy }: { label: string; title: string; copy: string }) {
  return <section className="page-hero"><div className="wrap"><div className="page-intro"><Eyebrow dark>{label}</Eyebrow><h1>{title}</h1><p>{copy}</p></div></div></section>;
}

function About() {
  return <Layout>
    <Meta title="About 2Worlds Dispatch | A practical dispatch partner" description="Learn about 2Worlds Dispatch and its straightforward, communication-first approach to freight dispatch support." />
    <PageHero label="About 2Worlds Dispatch" title="A better view of the road ahead." copy="Freight work asks a lot of the people behind the wheel. 2Worlds Dispatch exists to make dispatch coordination feel clearer and more manageable for owner-operators and carriers." />
    <PagePhotoGallery label="Freight work at a glance" photos={[
      { src: '/images/logistics-warehouse.jpg', alt: 'Freight staged across a busy logistics warehouse' },
      { src: '/images/reefer-truck-night.jpg', alt: 'A driver reviewing trip details beside a refrigerated truck' },
      { src: '/images/flatbed-truck.jpg', alt: 'A flatbed truck carrying secured steel freight' },
    ]} />
    <section className="section section-white"><div className="wrap split">
      <div className="split-copy"><Eyebrow dark>Our approach</Eyebrow><h2>Good support begins with listening.</h2><p>There is no one setup that suits every carrier. A useful first conversation is about what you run, what you want help with, and what responsibilities stay with each side.</p><p>2Worlds Dispatch focuses on practical freight coordination. Any working arrangement should be clear before anyone agrees to begin.</p><Link className="arrow-link" href="/how-it-works">See how we work <ArrowRight /></Link></div>
      <div className="split-photo"><img src="/images/truck-loading-dock.jpg" alt="Trucks and freight being coordinated at a distribution center dock" loading="lazy" decoding="async" /><div className="photo-tag">Two perspectives, one direction</div></div>
    </div></section>
    <section className="section section-warm"><div className="wrap"><div className="section-head"><div><Eyebrow dark>What you can expect</Eyebrow><h2>Clear from the start.</h2></div><p>We keep the conversation grounded in your operation and the details that shape a good fit.</p></div><div className="number-grid">
      <article className="number-card"><span className="index">01 / TRANSPARENCY</span><h3>Know what is included</h3><p>Talk through scope, responsibilities, and working expectations before agreeing to move forward.</p></article>
      <article className="number-card"><span className="index">02 / COMMUNICATION</span><h3>Keep things direct</h3><p>Make it easier to stay aligned with clear conversations about plans and changes.</p></article>
      <article className="number-card"><span className="index">03 / FIT</span><h3>Find the right rhythm</h3><p>Build the working approach around what has been discussed and agreed together.</p></article>
    </div></div></section>
    <section className="section section-dark"><div className="wrap cta-inner"><h2>Start with a conversation about your operation.</h2><Link className="btn-primary" href="/contact">Contact &amp; quote details <ArrowRight /></Link></div></section>
  </Layout>;
}

const services = [
  ['Load search support', 'Talk through how available freight should be compared with your equipment, availability, and preferences.'],
  ['Rate and load coordination', 'Review which load details matter to you and how questions or next steps will be handled.'],
  ['Scheduling and trip details', 'Agree on a clear way to keep pickup times, delivery windows, and trip information organized.'],
  ['Communication while in transit', 'Set expectations for updates and decide who to contact when a plan changes.'],
  ['Documentation coordination', 'Decide which documents need to be shared and how information should be handed off.'],
  ['Ongoing dispatch conversations', 'Revisit your preferences when needs change, and agree on any new scope before it begins.'],
];

function Services() {
  return <Layout>
    <Meta title="Freight Dispatch Services | 2Worlds Dispatch" description="Explore freight dispatch support areas for owner-operators and carriers, with scope and expectations discussed before engagement." />
    <PageHero label="Freight dispatch services" title="Talk through the details behind each load." copy="Dispatch support can involve different parts of the freight process. We will discuss what you need, what is included, and how the arrangement works before anything begins." />
    <section className="page-body section-warm"><div className="wrap">
      {services.map(([name, detail], index) => <article className="service-row" key={name}><span className="service-no">0{index + 1}</span><h2>{name}</h2><p>{detail}</p></article>)}
      <div className="process-band"><div className="process-card"><span>FOR OWNER-OPERATORS</span><h3>Support that respects your call.</h3><p>Discuss your individual preferences, availability, and working style before agreeing on dispatch support.</p></div><div className="process-card"><span>FOR CARRIERS</span><h3>A conversation about capacity.</h3><p>Review your operation and the responsibilities you are looking to have supported.</p></div><div className="process-card"><span>ALWAYS</span><h3>Clear scope, agreed together.</h3><p>Services, terms, and communication expectations are confirmed directly before work begins.</p></div></div>
    </div></section>
    <LoadBoardGallery />
     <section className="section section-white"><div className="wrap split"><div className="split-photo"><img src="/images/logistics-warehouse.jpg" alt="Freight pallets and loading equipment arranged inside a working logistics warehouse" loading="lazy" decoding="async" /><div className="photo-tag">Load search, discussed first</div></div><div className="split-copy"><Eyebrow dark>Before we begin</Eyebrow><h2>Let's make sure the details fit.</h2><p>Availability, equipment fit, scope, and commercial terms are all important. Bring your questions to an initial discussion so expectations are clear on both sides.</p><Link className="arrow-link" href="/faq">Read common questions <ArrowRight /></Link></div></div></section>
  </Layout>;
}

const process = [
  ['Start with an introduction', 'Tell us what you run, what support you are looking for, and what questions you have.'],
  ['Talk through the fit', 'Review responsibilities, communication, availability, and any requirements that matter to you.'],
  ['Confirm the arrangement', 'Read through the agreed scope, fees, and next steps before any work begins.'],
  ['Coordinate together', 'Keep to the agreed communication plan and raise changes as they come up.'],
];
function HowItWorks() {
  return <Layout>
    <Meta title="How It Works | 2Worlds Dispatch" description="See the steps for discussing, setting expectations, and beginning a freight dispatch working relationship with 2Worlds Dispatch." />
    <PageHero label="How it works" title="First, let's make sure it fits." copy="Getting started is a conversation, not a commitment. Talk through your operation, review the details, and decide whether the arrangement works for you." />
    <PagePhotoGallery label="A dispatch conversation in context" photos={[
      { src: '/images/semi-trucks-highway.jpg', alt: 'Two semi-trucks traveling along a highway at sunset' },
      { src: '/images/load-board-dispatcher.jpg', alt: 'A dispatcher reviewing freight listings at a workstation' },
      { src: '/images/truck-loading-dock.jpg', alt: 'Freight being coordinated at a distribution center dock' },
    ]} />
    <section className="page-body section-warm"><div className="wrap">
      {process.map(([name, detail], index) => <article className="service-row" key={name}><span className="service-no">0{index + 1}</span><h2>{name}</h2><p>{detail}</p></article>)}
      <div className="process-band"><div className="process-card"><span>YOU BRING</span><h3>Your operating picture</h3><p>Equipment, preferences, availability, and the kind of work you have in mind.</p></div><div className="process-card"><span>WE DISCUSS</span><h3>The working details</h3><p>Scope, expectations, communication, terms, and any open questions.</p></div><div className="process-card"><span>TOGETHER</span><h3>A clear decision</h3><p>Move forward only when the arrangement is understood and agreed.</p></div></div>
    </div></section>
    <section className="section section-white"><div className="wrap split"><div className="split-copy"><Eyebrow dark>Have questions first?</Eyebrow><h2>That's a good place to start.</h2><p>You do not need to have every detail figured out. Bring the questions that matter most to your operation and we can talk through what a working arrangement could involve.</p><Link className="arrow-link" href="/faq">Browse the FAQ <ArrowRight /></Link></div><div className="split-photo"><img src="/images/dispatch-route-map.jpg" alt="A route map on a tablet mounted inside a truck cab" loading="lazy" decoding="async" /><div className="photo-tag">Discuss the fit</div></div></div></section>
  </Layout>;
}

const faqs = [
  ['Who is 2Worlds Dispatch for?', 'The service is for owner-operators and carriers exploring freight-dispatch support. Whether it is a fit depends on your operation and the scope you agree on.'],
  ['What can dispatch support include?', 'Possible areas include load search, coordination, scheduling details, communication, and paperwork handoffs. The exact scope should be discussed before work begins.'],
  ['How do I get started?', 'Start by describing your operation and what you need help with. Then review responsibilities, communication, fees, and other terms before deciding.'],
  ['Do I have to commit after an initial discussion?', 'No. A conversation does not create an engagement. Work should begin only after everyone understands and agrees to the arrangement.'],
  ['How much does dispatch support cost?', 'Pricing has not been provided for this website. Ask about fees and how they work before agreeing to any service.'],
  ['What equipment or freight types do you support?', 'The business has not provided an equipment or freight-type list yet. Share your setup so fit can be discussed directly.'],
  ['How are updates handled during a load?', 'That depends on the agreed arrangement. Before work begins, talk through which updates you need and how you will communicate if plans change.'],
  ['How can I contact 2Worlds Dispatch?', 'Use the inquiry form at the bottom of any page. It prepares a message in your email app addressed to info@2worldsdispatch.com. Review it and press Send in that app; the website does not send or store it.'],
];
function FAQ() {
  const [open, setOpen] = useState<number | null>(0);
  return <Layout>
    <Meta title="Frequently Asked Questions | 2Worlds Dispatch" description="Answers about freight dispatch support, service scope, fees, getting started, and contacting 2Worlds Dispatch." />
    <PageHero label="Frequently asked questions" title="A few things worth knowing." copy="Straight answers about dispatch support, working expectations, and the details that should be discussed before getting started." />
    <PagePhotoGallery label="Freight and dispatch details" photos={[
      { src: '/images/flatbed-truck.jpg', alt: 'A flatbed truck with secured freight at a freight yard' },
      { src: '/images/logistics-warehouse.jpg', alt: 'A logistics warehouse prepared for freight handoffs' },
      { src: '/images/load-board-screen.jpg', alt: 'A freight load board beside a route map' },
    ]} />
    <section className="page-body section-warm"><div className="wrap faq-list">
      {faqs.map(([question, answer], index) => <article className="faq-item" key={question}>
        <button className="faq-q" aria-expanded={open === index} aria-controls={`faq-answer-${index}`} onClick={() => setOpen(open === index ? null : index)} data-testid={`button-faq-${index}`}><span>{question}</span>{open === index ? <X aria-hidden="true" /> : <Plus aria-hidden="true" />}</button>
        {open === index && <div className="faq-answer" id={`faq-answer-${index}`}>{answer}</div>}
      </article>)}
    </div></section>
  </Layout>;
}

function Contact() {
  return <Layout>
    <Meta title="Contact 2Worlds Dispatch | Freight Dispatch Inquiries" description="Use the inquiry form to prepare an email to 2Worlds Dispatch about freight support for your operation." />
    <PageHero label="Contact & quote information" title="Let's talk through the details." copy="Email us about your operation, the equipment you run, and the dispatch support you are looking for." />
    <PagePhotoGallery label="Dispatch planning and freight coordination" photos={[
      { src: '/images/load-board-dispatcher.jpg', alt: 'A dispatcher reviewing freight listings on two monitors' },
      { src: '/images/dispatch-route-map.jpg', alt: 'A route map displayed in a truck cab' },
      { src: '/images/reefer-truck-night.jpg', alt: 'A driver reviewing trip details beside a refrigerated truck' },
    ]} />
    <section className="page-body section-warm"><div className="wrap contact-grid">
      <aside className="contact-note"><Eyebrow dark>Before requesting a quote</Eyebrow><h2>What to include.</h2><p>Share your equipment type, availability, the support you are looking for, and any questions about fees or responsibilities. Please do not include sensitive personal or financial information.</p><div className="status-box" role="status" data-testid="status-contact-readiness"><strong>Email draft only.</strong><br />The form prepares a message in your email app; you review and send it there.</div></aside>
      <div className="contact-placeholder"><Eyebrow dark>Contact 2Worlds Dispatch</Eyebrow><h2>Start with an email.</h2><p>Use the link below to open your email app and send an inquiry. The message is sent by your email provider, not by this website.</p><p className="contact-domain"><a href="mailto:info@2worldsdispatch.com?subject=Freight%20Dispatch%20Inquiry">info@2worldsdispatch.com</a></p><a className="btn-primary" href="mailto:info@2worldsdispatch.com?subject=Freight%20Dispatch%20Inquiry">Email your inquiry <ArrowRight aria-hidden="true" /></a><p className="contact-domain">Website: <Link href="/">www.2worldsdispatch.com</Link></p><Link className="arrow-link" href="/services">Review dispatch support <ArrowRight /></Link></div>
    </div></section>
  </Layout>;
}

function OwnerOperators() {
  return <Layout>
    <Meta title="Owner-Operators | 2Worlds Dispatch" description="Learn how 2Worlds Dispatch approaches practical freight coordination for owner-operators, with clear scope and communication." />
    <PageHero label="For owner-operators" title="Dispatch support shaped around your operation." copy="You know your equipment, schedule, and limits best. Start by talking through the kind of support you want and the details that need to be clear first." />
    <PagePhotoGallery label="Owner-operator equipment and planning" photos={[
      { src: '/images/flatbed-truck.jpg', alt: 'A flatbed truck carrying secured steel freight' },
      { src: '/images/dispatch-route-map.jpg', alt: 'A route map displayed inside a truck cab' },
      { src: '/images/logistics-warehouse.jpg', alt: 'Freight staged across a logistics warehouse' },
    ]} />
    <section className="section section-white">
      <div className="wrap split">
        <div className="split-copy">
          <Eyebrow dark>Your operation comes first</Eyebrow>
          <h2>Clear expectations. A working approach that fits.</h2>
          <p>You bring the experience and make the decisions about your operation. A dispatch conversation should start with your priorities and a clear discussion of who handles what.</p>
          <ul className="check-list">
            <li><span className="check"><Check /></span>Discuss your equipment, availability, and preferences</li>
            <li><span className="check"><Check /></span>Confirm the scope and communication expectations</li>
            <li><span className="check"><Check /></span>Review fees and terms before agreeing to work together</li>
          </ul>
          <Link className="arrow-link" href="/services">Explore dispatch support <ArrowRight /></Link>
        </div>
        <div className="split-photo">
          <img src="/images/reefer-truck-night.jpg" alt="A driver reviewing trip details beside a refrigerated truck" loading="lazy" decoding="async" />
          <div className="photo-tag">Owner-operator support</div>
        </div>
      </div>
    </section>
    <section className="section section-warm">
      <div className="wrap">
        <div className="section-head">
          <div><Eyebrow dark>Before getting started</Eyebrow><h2>Make the details clear first.</h2></div>
          <p>Every operation is different. A direct conversation helps clarify what support is available and whether the working arrangement fits.</p>
        </div>
        <div className="number-grid">
          <article className="number-card"><span className="index">01 / YOUR NEEDS</span><h3>Share what matters</h3><p>Talk through the work you are looking for, your operating preferences, and the questions you want answered.</p></article>
          <article className="number-card"><span className="index">02 / SCOPE</span><h3>Agree on responsibilities</h3><p>Review what dispatch support includes and what remains your responsibility before moving forward.</p></article>
          <article className="number-card"><span className="index">03 / TERMS</span><h3>Review the arrangement</h3><p>Discuss fees, communication, and service terms directly. No engagement is implied by visiting this website.</p></article>
        </div>
      </div>
    </section>
    <section className="section section-white">
      <div className="wrap">
        <div className="section-head"><div><Eyebrow dark>Your equipment, your lanes</Eyebrow><h2>Every setup runs differently.</h2></div><p>Dry van, refrigerated, or flatbed, the right loads depend on what you haul and where you want to run. Tell us about your equipment so the conversation starts in the right place.</p></div>
        <div className="equipment-grid">
          <figure><img src="/images/semi-trucks-highway.jpg" alt="Dry van semi-trucks on an interstate highway" loading="lazy" decoding="async" /><figcaption>Dry van</figcaption></figure>
          <figure><img src="/images/reefer-truck-night.jpg" alt="A refrigerated trailer truck parked at dusk" loading="lazy" decoding="async" /><figcaption>Refrigerated</figcaption></figure>
          <figure><img src="/images/flatbed-truck.jpg" alt="A flatbed truck loaded with secured steel beams" loading="lazy" decoding="async" /><figcaption>Flatbed</figcaption></figure>
        </div>
      </div>
    </section>
    <section className="section section-dark">
      <div className="wrap cta-inner"><h2>Have questions about dispatch support?</h2><Link className="btn-primary" href="/how-it-works">See how it works <ArrowRight /></Link></div>
    </section>
  </Layout>;
}

function Carriers() {
  return <Layout>
    <Meta title="Dispatch Support for Carriers | 2Worlds Dispatch" description="Explore practical dispatch support for carriers, with responsibilities, scope, communication, and fees discussed before work begins." />
    <section className="carrier-hero">
      <div className="wrap carrier-hero-grid">
        <div className="carrier-hero-copy">
          <Eyebrow dark>For carriers</Eyebrow>
          <h1>Good coordination starts with a clear picture.</h1>
          <p>Every fleet has its own capacity, priorities, and way of working. Talk with 2Worlds Dispatch about the support you are looking for—and the details that need to be agreed before anything begins.</p>
          <div className="carrier-hero-actions">
            <Link className="btn-primary" href="/contact" data-testid="link-carriers-contact">Talk through your operation <ArrowRight aria-hidden="true" /></Link>
            <Link className="text-link" href="/how-it-works" data-testid="link-carriers-process">How it works <ArrowRight aria-hidden="true" /></Link>
          </div>
          <div className="carrier-note"><span>01 / 03</span> Scope first. Then a decision.</div>
        </div>
        <figure className="carrier-hero-photo">
          <img src="/images/carrier-highway-truck.jpg" alt="A freight truck traveling along a highway bordered by autumn trees" decoding="async" />
          <figcaption><span>ON THE ROAD</span> Each operation brings its own needs.</figcaption>
          <a className="carrier-photo-credit" href="https://www.pexels.com/photo/freight-truck-on-highway-in-autumn-setting-41158056/" target="_blank" rel="noreferrer">Photo: Pexels</a>
        </figure>
      </div>
    </section>

    <section className="section section-white carrier-intro">
      <div className="wrap carrier-intro-grid">
        <div className="carrier-section-marker"><span>01</span><i /></div>
        <div>
          <Eyebrow dark>A working conversation</Eyebrow>
          <h2>Support should be specific to the way you operate.</h2>
        </div>
        <p>Start with the practical picture: equipment, availability, lanes or freight preferences, and where added dispatch coordination could be useful. We can discuss possible support and responsibilities together; the exact scope is confirmed directly before work begins.</p>
      </div>
    </section>

    <section className="carrier-details">
      <div className="wrap carrier-details-grid">
        <figure className="carrier-yard-photo">
          <img src="/images/carrier-trailer-yard.jpg" alt="Rows of parked freight trailers and shipping containers in a sunny yard" decoding="async" />
          <figcaption>Capacity, equipment, and timing all shape the conversation.</figcaption>
          <a className="carrier-photo-credit" href="https://www.pexels.com/photo/parked-trailers-and-shipping-containers-in-sunny-lot-38812162/" target="_blank" rel="noreferrer">Photo: Pexels</a>
        </figure>
        <div className="carrier-details-copy">
          <Eyebrow dark>What to talk through</Eyebrow>
          <h2>Get the moving parts on the table.</h2>
          <p>A useful first discussion helps both sides understand what is being considered—without assuming capacity, availability, or a particular outcome.</p>
          <div className="carrier-topic-list">
            <article><span>01</span><div><h3>Your operation</h3><p>Equipment, operating setup, current needs, and the capacity you want to discuss.</p></div></article>
            <article><span>02</span><div><h3>Possible dispatch scope</h3><p>Load-search support, coordination, scheduling details, and communication preferences.</p></div></article>
            <article><span>03</span><div><h3>Working expectations</h3><p>Responsibilities, fees, terms, and next steps to review before deciding whether to proceed.</p></div></article>
          </div>
        </div>
      </div>
    </section>

    <section className="section section-warm carrier-fit">
      <div className="wrap">
        <div className="carrier-fit-heading">
          <div><Eyebrow dark>Before moving forward</Eyebrow><h2>Clarity is part of the setup.</h2></div>
          <p>There is no obligation created by an inquiry. Take time to understand the arrangement and decide whether it works for your business.</p>
        </div>
        <div className="carrier-fit-steps">
          <article><span>01 / SHARE</span><h3>Describe your needs</h3><p>Tell us what you run, what support you are exploring, and what questions you have.</p></article>
          <article><span>02 / REVIEW</span><h3>Discuss the details</h3><p>Talk through scope, responsibilities, communication, fees, and any open questions.</p></article>
          <article><span>03 / DECIDE</span><h3>Choose what fits</h3><p>Proceed only if the working arrangement is clear and agreed by everyone involved.</p></article>
        </div>
        <div className="carrier-process-link"><span>Want to see the sequence?</span><Link className="arrow-link" href="/how-it-works" data-testid="link-carriers-how-it-works">Review how it works <ArrowRight /></Link></div>
      </div>
    </section>

    <section className="carrier-contact-band">
      <div className="wrap carrier-contact-inner">
        <div><Eyebrow>Start with the essentials</Eyebrow><h2>Tell us what your operation needs.</h2><p>Share your equipment, capacity you would like to discuss, and the dispatch support you have in mind.</p></div>
        <Link className="btn-primary" href="/contact" data-testid="link-carriers-final-contact">Contact 2Worlds <ArrowRight aria-hidden="true" /></Link>
      </div>
    </section>
  </Layout>;
}

const legalDisclaimer = 'Draft for review. The owner confirmed Colorado LLC formation, a Boulder County business location, long- and short-haul dispatch support, and a percentage-based fee model. The complete notice address, exact fee formula and payment terms, dispatch authority, term and insurance details, selected state law and court venue, retention schedule, and state-specific disclosures remain unresolved. This page is not legal advice and does not certify compliance with any U.S. federal or state law.';

function LegalPage({ title, description, photos, children }: { title: string; description: string; photos: { src: string; alt: string }[]; children: ReactNode }) {
  return <Layout>
    <Meta title={`${title} | 2Worlds Dispatch`} description={description} />
    <PageHero label="Legal information" title={title} copy="Some business terms are confirmed, but key details and applicable state requirements remain unresolved. Do not rely on these drafts as final." />
    <PagePhotoGallery label={`${title} related freight images`} photos={photos} />
    <section className="page-body section-warm">
      <article className="wrap legal-document">
        <aside className="legal-disclaimer" role="note"><strong>Draft — legal review required</strong><br />{legalDisclaimer}</aside>
        {children}
      </article>
    </section>
  </Layout>;
}

function PrivacyPolicy() {
  return <LegalPage title="Privacy Policy" description="Draft privacy information for the 2Worlds Dispatch website. It describes current site features and identifies details that need owner and legal review." photos={[
    { src: '/images/logistics-warehouse.jpg', alt: 'Freight staged across a logistics warehouse' },
    { src: '/images/dispatch-route-map.jpg', alt: 'A route map displayed in a truck cab' },
    { src: '/images/load-board-screen.jpg', alt: 'A freight load board beside a route map' },
  ]}>
    <p className="legal-updated"><strong>Last updated:</strong> December 8, 2026 — draft for legal review.</p>
    <section className="legal-section"><h2>1. Who operates this website</h2><p>This website is operated by 2 Worlds Dispatching LLC under the 2Worlds Dispatch brand. The owner confirmed that the LLC was formed in Colorado and identified Boulder County, Colorado as the business location. A complete street or postal notice address has not been provided, so this remains a review draft. For questions, contact <a href="mailto:info@2worldsdispatch.com">info@2worldsdispatch.com</a>.</p></section>
    <section className="legal-section"><h2>2. Information this site collects</h2><p>If you create an account, Clerk processes sign-in and account information such as your email address and authentication details. When you submit an application, the website stores your account email, business or carrier name, contact name, phone number, operating state, optional USDOT and MC numbers, equipment type, preferred lanes, dispatch-support description, application status, and the dates and versions of your application-contact permission and safety acknowledgment. Authorized staff may add internal review notes.</p><p>If you separately check the optional SMS consent box, the website records your name, email, phone number, form source, message purpose, the exact consent wording and version, and the consent time. Inquiry messages themselves are not stored by this website. The public inquiry form prepares an email in your email app; your email provider transmits it if you press Send. Do not submit passwords, financial account numbers, or sensitive identity documents through the inquiry form.</p></section>
    <section className="legal-section"><h2>3. How information is used and stored</h2><p>Application information is used to review the request, contact you about that application, show its review status in your signed-in account, protect the service, and maintain an application record. SMS consent records are stored separately for audit and may be used only for the nonmarketing message purposes described in the SMS consent and Terms: inquiry/application replies and dispatch coordination updates for active customers. Application and SMS-consent records are stored in the website's PostgreSQL database hosted through Replit. Clerk provides account authentication. Staff access to application and SMS-consent records is restricted by a configured staff email allowlist.</p><p>The website does not currently send SMS messages or application-status email notifications. SMS sending will begin only if RingCentral registration is approved and messaging is configured. Check your account for application status changes. Technical information may be processed by Replit and other infrastructure providers to deliver, secure, and troubleshoot the website. Exact provider retention periods and internal access practices still need confirmation.</p></section>
    <section className="legal-section"><h2>4. Outside services, cookies, and tracking</h2><p>The site requests fonts from Google Fonts. Clerk uses authentication cookies needed for account sign-in. Replit provides the site-hosting environment and PostgreSQL database. RingCentral registration is in progress; SMS delivery is not active. If messaging is enabled, RingCentral may process opted-in phone numbers, message content, and delivery information as a service provider to transmit texts. No analytics tool, advertising pixel, or marketing-message platform is configured in the current website.</p><p>No mobile opt-in or text-message consent will be shared with third parties or affiliates. We do not sell or share SMS opt-in information for marketing. A messaging provider may process the phone number and message-delivery data needed to provide the opted-in service, but may not use that information to market its own or another business's products.</p></section>
    <section className="legal-section"><h2>5. Application permission and communications</h2><p>Before submitting an application, you must check a separate permission box asking 2 Worlds Dispatching LLC to review the application and contact you about that request using the email on your account or the phone number you provide. The application stores the permission date and version. This general contact permission is not SMS consent and is not consent to promotional messages. SMS consent is a separate optional, unchecked box. If selected, it covers only inquiry/application replies and dispatch coordination updates for active customers; it does not cover marketing. You may withdraw an application request or ask a privacy question by contacting <a href="mailto:info@2worldsdispatch.com">info@2worldsdispatch.com</a>.</p><p>The safety acknowledgment is separate from application-contact and SMS permissions. It does not waive or transfer legal duties. The website does not currently send promotional email, text messages, calls, messaging-app messages, or social-platform messages. Any future marketing program must be reviewed before launch and must use separate optional, channel-specific consent and working opt-out methods where required by law.</p></section>
    <section className="legal-section"><h2>6. Retention, security, and privacy requests</h2><p>The owner said application-data retention should follow the policy but did not provide a retention period or schedule. The retention schedule, privacy-request procedure, and complete security description must be confirmed before this becomes a final policy. For a privacy request, email <a href="mailto:info@2worldsdispatch.com">info@2worldsdispatch.com</a>. Requests are handled subject to applicable law and any records the business must retain.</p></section>
    <section className="legal-section"><h2>7. Children</h2><p>This freight-dispatch website is intended for adults conducting business and is not designed to collect information from children. The business should confirm its age policy and response process before publishing a final policy.</p></section>
    <section className="legal-section"><h2>8. Changes and contact</h2><p>Changes to this Policy should include an updated date and a clear notice when appropriate. The Colorado formation state and Boulder County business location were owner-confirmed; a complete notice address, retention periods, state-specific disclosures, and privacy-request procedures still require confirmation and legal review. Contact <a href="mailto:info@2worldsdispatch.com">info@2worldsdispatch.com</a>.</p></section>
  </LegalPage>;
}

function TermsAndConditions() {
  return <LegalPage title="Terms and Conditions" description="Draft website terms for 2Worlds Dispatch. These do not replace a dispatch service agreement and require owner and attorney review." photos={[
    { src: '/images/flatbed-truck.jpg', alt: 'A flatbed truck with secured steel freight' },
    { src: '/images/reefer-truck-night.jpg', alt: 'A refrigerated truck and driver reviewing trip details' },
    { src: '/images/load-board-dispatcher.jpg', alt: 'A dispatcher reviewing freight listings at a workstation' },
  ]}>
    <p className="legal-updated"><strong>Last updated:</strong> December 8, 2026 — revised review draft; not final.</p>
    <section className="legal-section"><h2>1. About these Terms</h2><p>These draft Terms govern use of the 2Worlds Dispatch website, account, and application features operated by 2 Worlds Dispatching LLC. The owner confirmed that the LLC was formed in Colorado and identified Boulder County, Colorado as the business location; a complete street or postal notice address has not been provided. These Terms are not a dispatch-services agreement, broker-carrier agreement, rate confirmation, or authorization to act for a carrier. The owner identified “USA” for governing law, but that does not select a state’s law or a court venue. Those details remain unresolved.</p></section>
    <section className="legal-section"><h2>2. Accounts and eligibility</h2><p>The account workspace is intended for adults conducting business. Keep your sign-in credentials secure and provide accurate information. Clerk processes account authentication. You are responsible for activity through your account unless you report a suspected compromise promptly to <a href="mailto:info@2worldsdispatch.com">info@2worldsdispatch.com</a>.</p></section>
    <section className="legal-section"><h2>3. Applications and contact permission</h2><p>Submitting an application asks 2 Worlds Dispatching LLC to review the request. It does not guarantee acceptance, service availability, a load, or a business result, and does not create a dispatch engagement. The owner described the intended service category as long-haul and short-haul dispatch support; the exact services and authorized actions must be set in a separate signed agreement. Before submission, applicants separately authorize contact about that application using the account email or provided phone number. That permission does not enroll anyone in promotional messaging. Application status is shown in the signed-in account; the website does not currently send status email notifications.</p></section>
    <section className="legal-section"><h2>4. Safety acknowledgment</h2><p>The application includes a separate safety acknowledgment stating that applicable driver and motor-carrier duties remain in force. It is not legal advice, a complete compliance checklist, a waiver, or a transfer of responsibility. No website content, load information, schedule, message, or dispatch instruction authorizes unsafe or unlawful operation. The parties must obtain appropriate legal and safety review for their actual operations.</p></section>
    <section className="legal-section"><h2>5. Draft agreements and downloads</h2><p>The dispatch-services agreement and safety acknowledgment files available on this site are drafts. The agreement now reflects the owner-confirmed Colorado formation state, Boulder County business location, long-haul and short-haul dispatch scope, and percentage-based fee model. It still needs a complete notice address, exact fee percentage and calculation/payment terms, detailed dispatch authority, term and cancellation terms, insurance requirements, governing state and court venue, and other party-specific details. The owner reported that counsel reviewed an earlier version; this revised draft and the actual arrangement still need counsel confirmation before use. Downloading, viewing, or editing a file does not sign it, create an electronic signature, or begin services.</p></section>
    <section className="legal-section"><h2>6. Website information</h2><p>Website content is general information about freight-dispatch support. It is not legal, tax, insurance, financial, safety, or regulatory advice and does not promise that any particular load, rate, availability, or business result will be obtained. The site does not determine a person's regulatory classification or certify FMCSA compliance.</p></section>
    <section className="legal-section"><h2>7. Acceptable use and intellectual property</h2><p>Do not use this site to violate law, interfere with its operation, submit false information, or attempt unauthorized access. The 2Worlds Dispatch name, website text, and design are reserved to their respective owners, subject to third-party materials and applicable law.</p></section>
    <section className="legal-section"><h2>8. Availability and governing law</h2><p>The site may change or be unavailable from time to time. The owner provided “USA” as the governing-law preference, but a state’s law and court venue must be selected; Colorado formation alone does not establish that choice. Any final limitations, disclaimers, consumer notices, governing state, and court venue must be reviewed by qualified counsel before publication. Nothing in these draft Terms excludes rights that cannot be excluded under applicable law.</p></section>
    <section className="legal-section"><h2>9. Communications, withdrawal, and contact</h2><p>The inquiry form prepares an email in your email app; you must send it there. The application permission covers only a response about the specific application and is not SMS or marketing consent. Optional SMS consent is separate and covers inquiry/application replies and dispatch coordination updates for active customers only. SMS sending is not active while RingCentral registration and setup are pending. You may withdraw an application request or ask a privacy question by emailing <a href="mailto:info@2worldsdispatch.com">info@2worldsdispatch.com</a>. The website does not currently send promotional email, texts, calls, messaging-app messages, or social-platform messages.</p></section>
    <section className="legal-section"><h2>10. SMS program terms</h2><p>If you select the separate optional SMS checkbox, you agree to receive nonmarketing text messages from 2 Worlds Dispatching LLC about your inquiry or application and dispatch coordination updates if you become a customer. Message frequency varies; message and data rates may apply. Reply STOP to opt out or HELP for help. Consent is optional and is not a condition of purchase or service. No promotional messages are included in this consent. SMS messages will not be sent unless the RingCentral messaging program is approved and activated. For questions, contact <a href="mailto:info@2worldsdispatch.com">info@2worldsdispatch.com</a>. See the <Link href="/privacy-policy">Privacy Policy</Link> for how SMS consent and delivery data are handled.</p></section>
  </LegalPage>;
}

function SignedInRoute({ children }: { children: ReactNode }) {
  const { isLoaded, isSignedIn } = useUser();
  if (!isLoaded) return <div className="account-loading" data-testid="loading-auth-state">Loading secure workspace…</div>;
  if (!isSignedIn) return <Redirect to="/sign-in" />;
  return children;
}

function HomeRedirect() {
  const { isLoaded, isSignedIn } = useUser();
  if (isLoaded && isSignedIn) return <Redirect to="/account" />;
  return <Home />;
}

function SignInPage() {
  return <div className="auth-page"><div className="auth-page-content">
    <SignIn routing="path" path={`${basePath}/sign-in`} signUpUrl={`${basePath}/sign-up`} />
    <PagePhotoGallery compact label="Freight dispatch account images" photos={[
      { src: '/images/flatbed-truck.jpg', alt: 'A flatbed truck carrying secured steel freight' },
      { src: '/images/dispatch-route-map.jpg', alt: 'A route map displayed inside a truck cab' },
      { src: '/images/load-board-screen.jpg', alt: 'A freight load board beside a route map' },
    ]} />
    <InquiryForm />
  </div></div>;
}

function SignUpPage() {
  return <div className="auth-page"><div className="auth-page-content">
    <SignUp routing="path" path={`${basePath}/sign-up`} signInUrl={`${basePath}/sign-in`} />
    <PagePhotoGallery compact label="Carrier application account images" photos={[
      { src: '/images/semi-trucks-highway.jpg', alt: 'Two semi-trucks traveling along a highway at sunset' },
      { src: '/images/logistics-warehouse.jpg', alt: 'Freight staged across a logistics warehouse' },
      { src: '/images/reefer-truck-night.jpg', alt: 'A driver reviewing trip details beside a refrigerated truck' },
    ]} />
    <InquiryForm />
  </div></div>;
}

function ClerkQueryClientCacheInvalidator() {
  const { addListener } = useClerk();
  const queryClient = useQueryClient();
  const previousUserId = useRef<string | null | undefined>(undefined);
  useEffect(() => {
    const unsubscribe = addListener(({ user }) => {
      const userId = user?.id ?? null;
      if (previousUserId.current !== undefined && previousUserId.current !== userId) {
        queryClient.clear();
      }
      previousUserId.current = userId;
    });
    return unsubscribe;
  }, [addListener, queryClient]);
  return null;
}

function Router() {
  return <RoutedErrorBoundary><Switch>
    <Route path="/" component={HomeRedirect} />
    <Route path="/sign-in/*?" component={SignInPage} />
    <Route path="/sign-up/*?" component={SignUpPage} />
    <Route path="/account"><SignedInRoute><AccountPage /></SignedInRoute></Route>
    <Route path="/staff/applications"><SignedInRoute><StaffApplicationsPage /></SignedInRoute></Route>
    <Route path="/about" component={About} />
    <Route path="/services" component={Services} />
    <Route path="/owner-operators" component={OwnerOperators} />
    <Route path="/carriers" component={Carriers} />
    <Route path="/how-it-works" component={HowItWorks} />
    <Route path="/faq" component={FAQ} />
    <Route path="/contact" component={Contact} />
    <Route path="/privacy-policy" component={PrivacyPolicy} />
    <Route path="/terms-and-conditions" component={TermsAndConditions} />
    <Route path="/dispatch-agreement"><Layout><Meta title="Agreement Drafts | 2Worlds Dispatch" description="Download the dispatch services agreement and road-safety acknowledgment drafts for legal review." /><DispatchAgreementPage /></Layout></Route>
    <Route component={NotFound} />
  </Switch></RoutedErrorBoundary>;
}

function RoutedErrorBoundary({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  return <ErrorBoundary resetKey={location}>{children}</ErrorBoundary>;
}

function ClerkProviderWithRoutes() {
  const [, setLocation] = useLocation();
  return <ClerkProvider
    publishableKey={clerkPubKey}
    proxyUrl={clerkProxyUrl}
    appearance={clerkAppearance}
    signInUrl={`${basePath}/sign-in`}
    signUpUrl={`${basePath}/sign-up`}
    localization={{
      signIn: { start: { title: 'Welcome back', subtitle: 'Sign in to continue to your carrier workspace.' } },
      signUp: { start: { title: 'Create your workspace', subtitle: 'Apply for freight dispatch support and track review.' } },
    }}
    routerPush={(to) => setLocation(stripBase(to))}
    routerReplace={(to) => setLocation(stripBase(to), { replace: true })}
  >
    <QueryClientProvider client={queryClient}><TooltipProvider>
      <ClerkQueryClientCacheInvalidator />
      <Router />
      <Toaster />
    </TooltipProvider></QueryClientProvider>
  </ClerkProvider>;
}

function App() {
  return <WouterRouter base={basePath}><ClerkProviderWithRoutes /></WouterRouter>;
}

export default App;
