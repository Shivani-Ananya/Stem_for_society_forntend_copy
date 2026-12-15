import React from "react";
import { Link } from "react-router-dom";
import { Reveal } from "@/sfs/components/ui/Reveal";
import { PageFrame, PageHero } from "@/sfs/components/page/PageFrame";
import { headerImages } from "@/sfs/data/headerImages";
import { contact } from "@/sfs/data/content";

/**
 * Terms and Conditions. Written to match how the platform works today: student and partner accounts, partner-run
 * courses that Ascendera approves, Razorpay payments, certificates, Campus Ambassadors and blog submissions.
 * Keep it in step with the Privacy Policy (src/components1/PrivacyPolicy.tsx) and the Refund Policy.
 */
const LAST_UPDATED = "15 December 2026";

const link = "font-medium text-deep underline underline-offset-2";

const TermsConditions: React.FC = () => {
  const sections: { title: string; content: React.ReactNode }[] = [
    {
      title: "1. About these terms",
      content: (
        <p>
          These terms apply to everyone who uses the Ascendera website and learning platform. By creating an account,
          enrolling in a programme, submitting a form or otherwise using the site, you agree to them. If you are under 18,
          a parent or guardian must agree to these terms for you, and by enrolling a child you confirm that you are their
          parent or guardian.
        </p>
      ),
    },
    {
      title: "2. What Ascendera offers",
      content: (
        <>
          <ul>
            <li>The Ascendera Academy: Industry Skills, Professional Skills and Finishing School programmes.</li>
            <li>Courses, trainings and events, online or in person, run by Ascendera or by partner organisations.</li>
            <li>Certificates for completed courses.</li>
            <li>Partnerships with institutions and organisations, the Campus Ambassador programme, our community channels and the blog.</li>
          </ul>
          <p className="mt-2">
            Network Beyond Campus is a separate website with its own terms. Course details such as dates, format, location,
            price and who teaches it are shown on each course page and may change; we will tell enrolled students about
            important changes.
          </p>
        </>
      ),
    },
    {
      title: "3. Your account",
      content: (
        <ul>
          <li>You can sign up with your email address and a password, or with Google.</li>
          <li>Give accurate details. The name on your account is the name printed on your certificates.</li>
          <li>Keep your password private and do not share your account. You are responsible for what happens under it.</li>
          <li>Tell us straight away at {contact.email} if you think someone else has used your account.</li>
        </ul>
      ),
    },
    {
      title: "4. Courses run by partners",
      content: (
        <p>
          Many courses are created and taught by partner organisations or instructors. We review each course before it is
          listed and again when a partner changes it, but the partner is responsible for the course content, its teaching
          and anything it promises. If you have a problem with a partner's course, contact us and we will help sort it out.
        </p>
      ),
    },
    {
      title: "5. Fees and payments",
      content: (
        <ul>
          <li>Prices are in Indian Rupees (INR) and are shown on the course page before you pay.</li>
          <li>Payments are processed securely by Razorpay. Your place is confirmed once the payment succeeds, and we email you a receipt.</li>
          <li>Prices for future batches may change; this does not affect what you have already paid.</li>
          <li>
            Cancellations and refunds follow our <Link to="/refund-policy" className={link}>Refund Policy</Link>.
          </li>
        </ul>
      ),
    },
    {
      title: "6. Certificates",
      content: (
        <ul>
          <li>A certificate is issued when you complete a course as the course requires. Each has its own certificate number.</li>
          <li>Certificates recognise participation and skills. They are not academic degrees and do not guarantee a job, an admission or any other outcome.</li>
          <li>We may cancel a certificate that was obtained dishonestly or through a mistake.</li>
        </ul>
      ),
    },
    {
      title: "7. Course partners",
      content: (
        <p>
          Organisations and instructors who offer courses must give accurate details about themselves and their courses,
          hold the rights to everything they upload, and deliver courses as described. Course fees are collected by
          Ascendera, and the partner's share, as agreed with them, is paid out through Razorpay to the bank account or UPI
          ID they provide. We may decline, pause or remove a course or a partner account that breaks these terms.
        </p>
      ),
    },
    {
      title: "8. Things you post",
      content: (
        <p>
          When you leave a rating or feedback, submit a blog article or send an application, you confirm it is your own
          work and does not break anyone's rights. You keep ownership of it, but you allow Ascendera to show, edit for
          length and format, and share it on the site and our channels with your name. Blog articles are reviewed before
          they are published, and we may decline or remove any content.
        </p>
      ),
    },
    {
      title: "9. Campus Ambassadors",
      content: (
        <p>
          Applying does not guarantee a place. Ambassadors are selected by Ascendera, represent us on their campus
          voluntarily and are not our employees. Benefits such as discounts, points or event access are as announced for
          each cycle and may change.
        </p>
      ),
    },
    {
      title: "10. Acceptable use",
      content: (
        <>
          <p className="mb-2">When using Ascendera you must not:</p>
          <ul>
            <li>harass, abuse or discriminate against anyone, in sessions or online;</li>
            <li>copy, record, resell or share paid course material without permission;</li>
            <li>submit plagiarised work or cheat to gain a certificate;</li>
            <li>scrape the site, or try to break into, overload or disrupt it;</li>
            <li>pretend to be someone else or use another person's account.</li>
          </ul>
          <p className="mt-2">We may suspend or close an account that does this. Any refund then follows the Refund Policy.</p>
        </>
      ),
    },
    {
      title: "11. Our content",
      content: (
        <p>
          The Ascendera name and logo, the website's design and our own course material belong to Ascendera. Partner course
          material belongs to the partner. You may use it for your own learning, but not reproduce or distribute it without
          permission.
        </p>
      ),
    },
    {
      title: "12. Other services",
      content: (
        <p>
          The site uses or links to services run by others, such as Google sign-in, Razorpay, WhatsApp, YouTube and social
          networks. Their own terms and privacy policies apply when you use them. How we handle your personal data is
          explained in our <Link to="/privacy-policy" className={link}>Privacy Policy</Link>.
        </p>
      ),
    },
    {
      title: "13. Availability and liability",
      content: (
        <p>
          We work to keep the platform running, but we cannot promise it will always be available or free of errors.
          As far as the law allows, Ascendera is not responsible for indirect losses, and our total responsibility for any
          claim about a programme is limited to the fee you paid for that programme. Nothing in these terms limits rights you
          have under Indian consumer protection law.
        </p>
      ),
    },
    {
      title: "14. Changes to these terms",
      content: (
        <p>
          We may update these terms, and will change the "last updated" date above when we do. Important changes will also
          be announced by email or on the site. Using the platform after a change means you accept the updated terms.
        </p>
      ),
    },
    {
      title: "15. Law and disputes",
      content: (
        <p>
          These terms are governed by the laws of India. Disputes will be handled by the courts in Chennai, Tamil Nadu.
          Please contact us first so we can try to resolve any problem directly.
        </p>
      ),
    },
    {
      title: "16. Contact",
      content: (
        <p>
          Ascendera, {contact.address}. Email:{" "}
          <a href={`mailto:${contact.email}`} className={link}>{contact.email}</a>.
        </p>
      ),
    },
  ];

  return (
    <PageFrame>
      <PageHero background={headerImages.terms} title="Terms & Conditions" description={`Ascendera | Last updated: ${LAST_UPDATED}`} />

      <section className="section" aria-label="Terms & Conditions">
        <div className="container-x">
          <div className="mx-auto max-w-3xl leading-relaxed">
            {sections.map((section) => (
              <Reveal as="section" key={section.title} className="border-t border-tint py-8">
                <h2 className="t-heading mb-3">{section.title}</h2>
                <div className="t-body text-ink/75 [&_li+li]:mt-2 [&_ul]:list-disc [&_ul]:pl-6">{section.content}</div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </PageFrame>
  );
};

export default TermsConditions;
