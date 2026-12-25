import PageHero from "../components/PageHero";
import { Suspense } from "react";
import { getPublishedPageContent } from "@/lib/website-editor";
import { DEFAULT_CONTACT_CONTENT, type ContactPageContent } from "@/lib/website-content";
import LoadingScreen from "../components/LoadingScreen";
import WhatsAppEnquiryLink from "./WhatsAppEnquiryLink";
import Link from "next/link";
import type { Metadata } from "next";
import { getSiteUrl, publicAlternates } from "@/lib/seo";
import JsonLd from "../components/JsonLd";
import { breadcrumbSchema } from "@/lib/structured-data";

export const metadata: Metadata = {
  title: "Contact Career Colors",
  description:
    "Contact Career Colors about career counselling, career guidance, psychometric assessment and student development support.",
  alternates: publicAlternates("/contact"),
};

async function ContactContent() {
  const published = await getPublishedPageContent<ContactPageContent>("contact", DEFAULT_CONTACT_CONTENT);
  const content = {
    ...DEFAULT_CONTACT_CONTENT,
    ...published,
    fieldLabels: { ...DEFAULT_CONTACT_CONTENT.fieldLabels, ...(published.fieldLabels || {}) },
  };

  return (
    <>
      <PageHero kicker={content.heroKicker} title={content.heroTitle} text={content.heroText} cta={content.heroCtaText} href={content.heroCtaUrl} />
      <section className="section form-section">
        <div className="wrap form-layout">
          <div className="form-intro">
            <p className="kicker">{content.formKicker}</p>
            <h2>{content.formHeading}</h2>
            <p>{content.formDescription}</p>
            <Link className="text-link" href="/about">
              Explore Career Colors' Approach
            </Link>

            <div className="contact-details">
              {content.phone && <a href={`tel:${content.phone.replace(/[^\d+]/g, "")}`}><span>Phone</span><b>{content.phone}</b></a>}
              {content.email && <a href={`mailto:${content.email}`}><span>Email</span><b>{content.email}</b></a>}
              {content.address && <div><span>Address</span><b>{content.address}</b></div>}
              {content.whatsapp && <a href={`https://wa.me/${content.whatsapp.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer"><span>WhatsApp</span><b>{content.whatsapp}</b></a>}
              <div className="contact-social">
                <span>Follow</span>
                <a className="contact-social-link" href="https://www.instagram.com/rajpalaastha?utm_source=qr&jplx=MW5vM2MzZnNpZDR1Nw%3D%3D" target="_blank" rel="noopener noreferrer">
                  <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" strokeWidth="2" /><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" strokeWidth="2" /><circle cx="17.5" cy="6.5" r="1.25" fill="currentColor" /></svg>
                  Instagram ↗
                </a>
                <a className="contact-social-link" href="https://www.facebook.com/people/Career-Colors-The-Career-Counsellors/61574978527851/?rdid=kwyP36awC9LC1IF2&share_url=https%3A%2F%2Fwww.facebook.com%2Fshare%2F1ACvDqbTUX%2F" target="_blank" rel="noopener noreferrer">
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.2 8.1V6.8c0-.7.5-.9.9-.9h2.3V2.2h-3.1c-3.5 0-4.3 2.6-4.3 4.3v1.6H7.8V12H10v9.8h4.2V12h3l.4-3.9h-3.4Z" fill="currentColor" /></svg>
                  Facebook ↗
                </a>
              </div>
            </div>
          </div>
          <form className="site-form">
            <label>{content.fieldLabels.fullName}<input name="full_name" required maxLength={100} /></label>
            <label>{content.fieldLabels.email}<input name="email" type="email" required maxLength={254} placeholder="name@example.com" /></label>
            <label>{content.fieldLabels.phone}<input name="phone" type="tel" required inputMode="numeric" pattern="[0-9]{10}" title="Enter a valid 10-digit phone number" maxLength={10} placeholder="9876543210" /></label>
            <label>{content.fieldLabels.message}<textarea name="message" required maxLength={3000} /></label>
            <WhatsAppEnquiryLink className="btn btn-dark">Send Enquiry <b>→</b></WhatsAppEnquiryLink>
          </form>
        </div>
      </section>

      <section className="section location-section">
        <div className="wrap">
          <div className="location-heading">
            <div><p className="kicker">{content.locationKicker}</p><h2>{content.locationHeading}</h2></div>
            <a className="btn btn-dark" href={content.contactButtonUrl} target="_blank" rel="noopener noreferrer">{content.contactButtonText} <b>↗</b></a>
          </div>
          <div className="map-frame">
            <iframe title="Career Colors location on Google Maps" src={content.mapUrl} loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen />
          </div>
        </div>
      </section>
    </>
  );
}

export default function ContactPage() {
  const siteUrl = getSiteUrl();
  return (
    <Suspense fallback={<LoadingScreen />}>
      {siteUrl && (
        <JsonLd
          data={breadcrumbSchema([
            { name: "Home", url: siteUrl },
            { name: "Contact", url: `${siteUrl}/contact` },
          ])}
        />
      )}
      <ContactContent />
    </Suspense>
  );
}
