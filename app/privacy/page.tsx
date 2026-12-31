import type { Metadata } from 'next';
import {siteConfig} from '@/lib/site';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: 'How DevAgentic collects, uses, and protects information.',
  alternates: { canonical: '/privacy' },
};

export default function PrivacyPolicyPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-16">
      <h1 className="text-4xl font-extrabold text-slate-900 mb-8">Privacy Policy</h1>
      
      <div className="prose prose-slate max-w-none">
        <p><strong>Last updated:</strong> December 31, 2026</p>

        <p>
          At DevAgentic, we take your privacy seriously. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you visit our website.
        </p>

        <h2>1. Information We Collect</h2>
        <p>
          We may collect information about you in a variety of ways. The information we may collect on the Site includes:
        </p>
        <ul>
          <li><strong>Personal Data:</strong> Information you voluntarily provide, such as your name and email address when contacting us. We do not request shipping addresses or telephone numbers through this site.</li>
          <li><strong>Derivative Data:</strong> Information our servers automatically collect when you access the Site, such as your IP address, your browser type, your operating system, your access times, and the pages you have viewed directly before and after accessing the Site.</li>
        </ul>

        <h2>2. Use of Your Information</h2>
        <p>
          Having accurate information about you permits us to provide you with a smooth, efficient, and customized experience. Specifically, we may use information collected about you via the Site to:
        </p>
        <ul>
          <li>Respond to questions, correction requests, and collaboration requests.</li>
          <li>Improve our website and the content we provide.</li>
          <li>Monitor and analyze usage and trends to improve your experience with the Site.</li>
        </ul>

        <h2>3. Disclosure of Your Information</h2>
        <p>
          We will not sell, rent, or trade your personal information to third parties. We may share information we have collected about you in certain situations, such as to comply with legal obligations or to protect the rights and property of DevAgentic.
        </p>
        <p>
          When advertising or analytics services are enabled on this website, the providers of those services — including Google — may collect and receive information as described in the cookies and advertising sections below. Each such provider processes that information under its own privacy policy.
        </p>

        <h2>4. Data Security</h2>
        <p>
          We use administrative, technical, and physical security measures to help protect your personal information. While we have taken reasonable steps to secure the personal information you provide to us, please be aware that despite our efforts, no security measures are perfect or impenetrable, and no method of data transmission can be guaranteed against any interception or other type of misuse.
        </p>

        <h2>5. Cookies and advertising</h2>
        <p>
          We may use essential cookies and, after the required consent is obtained, analytics or
          advertising technologies provided by third parties. These providers may process browser,
          device, and usage information to measure performance or deliver relevant advertising.
          See our <a href="/cookies">Cookie Policy</a> for more information and available choices.
        </p>
        <h2>6. Advertising cookies and third-party ad serving</h2>
        <p>
          Third parties may be placing and reading cookies on your browser, or using web beacons or IP addresses to collect information as a result of ad serving on this website. This includes Google and its advertising partners, whose technologies may collect information such as your IP address, browser and device identifiers, and pages viewed, in order to serve, measure, and — where permitted — personalize advertising.
        </p>
        <p>
          DevAgentic uses, or plans to use, third-party advertising services, including
          Google AdSense, to display advertisements on this website. These third-party
          vendors, including Google, use cookies and similar technologies to serve ads
          based on your prior visits to this website and other websites.
        </p>
        <p>
          Google&apos;s use of advertising cookies enables it and its partners to serve ads to
          you based on your visits to this site and other sites on the Internet. These
          cookies may be used to measure ad performance, limit how often you see the same
          ad, detect invalid traffic and fraud, and — where you have given consent or
          where it is otherwise permitted — personalize the ads you see.
        </p>
        <p>
          You can learn how Google uses information from sites and apps that use its
          services here: <a href="https://policies.google.com/technologies/partner-sites">How Google uses information from sites or apps that use our services</a>.
        </p>
        <p>
          You can opt out of personalized advertising by visiting Google Ads Settings:
          <a href="https://adssettings.google.com"> https://adssettings.google.com</a>.
          You may also opt out of interest-based advertising from many participating companies through the Digital Advertising Alliance at optout.aboutads.info (https://optout.aboutads.info). Opt-outs are stored per browser and device, so you may need to repeat them if you clear cookies or use a different browser. Turning off
          ad personalization does not remove ads from this website; it means the ads you
          see will be less relevant to your interests. You can also control or delete
          cookies through your browser settings at any time. Blocking cookies may affect
          how some parts of this website work.
        </p>
        <p>
          Other third-party ad networks or vendors may also serve ads on this website in
          the future. If they do, they may use cookies and similar technologies in the
          same way, subject to their own privacy policies. We will update this page if
          our advertising partners change.
        </p>
        <h2>7. Consent for visitors in the EEA, the UK and Switzerland</h2>
        <p>
          If you are visiting from the European Economic Area (EEA), the United Kingdom, or Switzerland, we will obtain your consent, where legally required, for the use of cookies or other local storage and for the collection, sharing, and use of your personal data for advertising personalization, in line with Google's EU user consent policy. When personalized ads are served to visitors in these regions, consent is gathered through a consent management platform (CMP) certified by Google and integrated with the IAB Transparency and Consent Framework, such as Google's Privacy & messaging consent message. You can change or withdraw your consent at any time through the consent options available on this website. If you do not consent, you may still see non-personalized ads.
        </p>
        <h2>8. Contact Us</h2>
        <p>
          If you have questions or comments about this Privacy Policy, please contact us at:
        </p>
        <p>
          <strong>DevAgentic</strong><br />
          {siteConfig.privacyEmail}
        </p>
      </div>
    </div>
  );
}
