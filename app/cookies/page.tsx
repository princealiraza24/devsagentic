import type { Metadata } from 'next';
import {siteConfig} from '@/lib/site';

export const metadata: Metadata = {
  title: 'Cookie Policy',
  description: 'Information about cookies and similar technologies used by DevAgentic.',
  alternates: { canonical: '/cookies' },
};

export default function CookiesPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-16">
      <h1 className="text-4xl font-extrabold text-slate-900 mb-8">Cookie Policy</h1>
      <div className="prose prose-slate max-w-none">
        <p><strong>Effective Date:</strong> November 3, 2026</p>
        <p>
          This policy describes how cookies and similar technologies may be used on DevAgentic.
          The technologies in use can change when site features or third-party services change.
        </p>
        <h2>Essential technologies</h2>
        <p>
          These technologies support security, navigation, and basic site functionality. They
          cannot be disabled through the site because the website may not work correctly without
          them.
        </p>
        <h2>Analytics and advertising technologies</h2>
        <p>
          If analytics or advertising services are added, their providers may use cookies or
          similar technologies to measure visits, prevent abuse, or deliver and measure ads.
          Where applicable law requires consent, those technologies should not be enabled before
          the required consent is obtained.
        </p>
        <h2>Your choices and consent</h2>
        <p>
          When you first visit DevAgentic, we may ask for your consent before using
          non-essential cookies, such as advertising and personalization cookies.
          Essential cookies that are needed for the website to function and stay secure
          do not require consent.
        </p>
        <p>
          If you are visiting from the European Economic Area (EEA), the United Kingdom,
          or Switzerland, personalized advertising cookies will only be used where you
          have given your consent through the consent message shown on this website, in
          line with Google&apos;s EU user consent requirements. You can change or withdraw
          your consent at any time through the consent options available on this website,
          or by clearing cookies in your browser and revisiting the site.
        </p>
        <h2>Advertising cookies</h2>
        <p>
          We use, or plan to use, Google AdSense and similar advertising services.
          Google and its partners use advertising cookies to serve and measure ads,
          including ads based on your prior visits to this and other websites. Learn
          more: <a href="https://policies.google.com/technologies/partner-sites">How Google uses information from sites or apps that use our services</a>.
        </p>
        <h2>How to opt out</h2>
        <ul>
          <li>
            <strong>Personalized ads:</strong> Turn off ad personalization in Google Ads Settings:
            <a href="https://adssettings.google.com"> https://adssettings.google.com</a>.
          </li>
          <li>
            <strong>Browser controls:</strong> Most browsers let you block or delete cookies in their
            settings. Blocking all cookies may break parts of this website.
          </li>
          <li>
            <strong>Consent message:</strong> Where a consent message is shown, use it to accept,
            reject, or customize non-essential cookies, and revisit it whenever you want
            to change your choice.
          </li>
        </ul>
        <p>
          Opting out of personalized advertising does not stop ads from appearing; the
          ads simply will not be tailored to your interests.
        </p>
        <h2>Tools and text you enter</h2>
        <p>
          The JSON Formatter and LLM Token Estimator process the text you enter in your browser
          and do not send it to a DevAgentic application API. See each tool page for its specific
          limitations.
        </p>
        <h2>Questions</h2>
        <p>
          Contact {siteConfig.privacyEmail} with questions about cookies or privacy.
        </p>
      </div>
    </div>
  );
}
