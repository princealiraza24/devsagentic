import type { Metadata } from 'next';
import {siteConfig} from '@/lib/site';

export const metadata: Metadata = {
  title: 'Cookie Policy',
  description: 'Information about cookies and similar technologies used by DevsAgentic.',
  alternates: { canonical: '/cookies' },
};

export default function CookiesPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-16">
      <h1 className="text-4xl font-extrabold text-slate-900 mb-8">Cookie Policy</h1>
      <div className="prose prose-slate max-w-none">
        <p><strong>Effective Date:</strong> November 3, 2026</p>
        <p>
          This policy describes how cookies and similar technologies may be used on DevsAgentic.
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
        <h2>Your choices</h2>
        <p>
          This site does not currently provide a dedicated cookie preference center. You can
          manage or block cookies through your browser settings; blocking essential cookies may
          affect site functionality. If we add analytics or advertising that requires an
          on-site consent choice, we will provide an appropriate consent mechanism before
          enabling those technologies for visitors who must be asked.
        </p>
        <h2>Tools and text you enter</h2>
        <p>
          The JSON Formatter and LLM Token Estimator process the text you enter in your browser
          and do not send it to a DevsAgentic application API. See each tool page for its specific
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
