import { Link } from 'wouter';
import { ArrowRight } from 'lucide-react';
import { InquiryForm } from '@/components/inquiry-form';

export default function NotFound() {
  return <div className="site-shell">
    <header className="nav"><div className="wrap nav-inner"><Link href="/" className="brand" aria-label="2Worlds Dispatch home"><img className="brand-logo" src={`${import.meta.env.BASE_URL.replace(/\/$/, '')}/2worlds-logo-latest.png`} alt="" /></Link><Link href="/" className="nav-cta">Back to home <ArrowRight aria-hidden="true" /></Link></div></header>
    <main>
      <section className="not-found">
        <div className="not-found-copy"><span className="eyebrow dark">Wrong turn, not a dead end</span><p className="not-found-code">404 / ROUTE NOT FOUND</p><h1>Let's get you<br />back on track.</h1><p>The page you're looking for isn't here. Find your way back to the dispatch overview, or choose a useful next stop.</p><div className="hero-actions"><Link className="btn-primary" href="/">Back to the home page <ArrowRight aria-hidden="true" /></Link><Link className="text-link dark-link" href="/services">Explore support</Link></div></div>
      </section>
      <section className="not-found-gallery wrap" aria-label="Freight dispatch scenes">
        <img src="/images/flatbed-truck.jpg" alt="A flatbed truck carrying secured steel freight" loading="lazy" decoding="async" />
        <img src="/images/logistics-warehouse.jpg" alt="Freight staged across a logistics warehouse" loading="lazy" decoding="async" />
        <img src="/images/semi-trucks-highway.jpg" alt="Two semi-trucks traveling along a highway at sunset" loading="lazy" decoding="async" />
      </section>
      <InquiryForm />
    </main>
    <footer className="footer"><div className="wrap footer-bottom"><span>© {new Date().getFullYear()} 2Worlds Dispatch</span><Link href="/contact">Contact readiness <ArrowRight aria-hidden="true" /></Link></div></footer>
  </div>;
}
