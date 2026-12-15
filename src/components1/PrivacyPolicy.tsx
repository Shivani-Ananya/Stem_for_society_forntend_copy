import React from "react";
import { Link } from "react-router-dom";
import { Reveal } from "@/sfs/components/ui/Reveal";
import { PageFrame, PageHero } from "@/sfs/components/page/PageFrame";
import { headerImages } from "@/sfs/data/headerImages";
import { contact } from "@/sfs/data/content";

/**
 * Privacy Policy. Written to match what the platform actually collects and the services it really uses
 * (see the backend schema in sfs_v3_backend/src/db/schema and the frontend's src/lib/hooks.ts and observability.ts).
 * If a new form field, outside service or tracking tool is added, update this page in the same change.
 */
const LAST_UPDATED = "15 December 2026";

const PrivacyPolicy: React.FC = () => {
  const sections: { title: string; content: React.ReactNode }[] = [
    {
      title: "1. Who we are",
      content: (
        <p>
          Ascendera runs this website and its learning platform, where students join courses, trainings and events, and
          partner organisations offer their own courses. In this policy, "Ascendera", "we", "us" and "our" mean us; "you"
          means anyone who uses the site, whether as a visitor, a student, a parent or guardian, a course partner or
          someone who sends us an enquiry. We handle personal data in line with India's Digital Personal Data Protection
          Act, 2023 and other laws that apply.
        </p>
      ),
    },
    {
      title: "2. What we collect",
      content: (
        <>
          <p className="mb-2">We only collect what you give us or what the site needs to work:</p>
          <ul>
            <li>
              <b>Student account:</b> first and last name, email address, 10-digit mobile number and password. We never
              store your password itself, only a salted hash of it. If you sign in with Google, we receive your name,
              email address and profile picture from Google.
            </li>
            <li>
              <b>Learning records:</b> the courses and trainings you join, the lessons you complete, completion dates,
              any rating and feedback you leave, and the certificates issued to you (with their certificate numbers).
            </li>
            <li>
              <b>Payments:</b> the order and payment references, amount and status of each payment. Card, UPI and bank
              details you enter at checkout go straight to Razorpay; we do not receive or store them.
            </li>
            <li>
              <b>Course partners:</b> contact name, email, organisation, address, GST number, logo and the digital
              signature printed on certificates, plus the bank account or UPI details needed to pay you your share of
              course fees.
            </li>
            <li>
              <b>Enquiries and partnership forms:</b> your name, designation, department, organisation, website, email,
              phone number, address, city and state, what you are interested in, your preferred meeting date and time,
              your message and the page you sent it from.
            </li>
            <li>
              <b>Campus Ambassador applications:</b> name, email, mobile number, course and department, college name,
              year and city, date of birth and, if you choose, your LinkedIn profile.
            </li>
            <li>
              <b>Blog writers:</b> name, email, designation, LinkedIn profile and the articles you submit.
            </li>
            <li>
              <b>Verification codes:</b> one-time codes sent by email to confirm an email address or reset a password.
              They expire after 10 minutes.
            </li>
            <li>
              <b>Technical data:</b> your IP address and browser details in server logs, used to keep the service
              secure and stop abuse, and error reports when something breaks (see section 5).
            </li>
          </ul>
        </>
      ),
    },
    {
      title: "3. How we use it",
      content: (
        <ul>
          <li>To create and run your account and let you sign in.</li>
          <li>To enrol you in courses and trainings, track your progress and issue your certificates.</li>
          <li>To take payments, send receipts and handle refunds under our <Link to="/refund-policy" className="font-medium text-deep underline underline-offset-2">Refund Policy</Link>.</li>
          <li>To send you emails about your account, enrolments, course updates and payments.</li>
          <li>To answer enquiries and arrange partnerships, and to review Campus Ambassador applications and blog submissions.</li>
          <li>To pay course partners and show their name, logo and signature on their courses and certificates.</li>
          <li>To find and fix errors, keep the platform secure and prevent fraud or misuse.</li>
          <li>To meet our legal, tax and accounting duties.</li>
        </ul>
      ),
    },
    {
      title: "4. Certificates and what others can see",
      content: (
        <p>
          A certificate shows your name, the course, its duration, the partner who delivered it and a certificate number.
          It is stored as a file with its own web link so you can download it and share it, for example on LinkedIn.
          Anyone you give that link to can open it. If you are enrolled in a course run by a partner, that partner can see
          your name, contact details and progress in that course so they can teach it. Ratings, feedback and published blog
          articles may be shown on the site with your name.
        </p>
      ),
    },
    {
      title: "5. Services we share data with",
      content: (
        <>
          <p className="mb-2">
            We do not sell your personal data or share it for advertising. We use these service providers, who handle
            data for us only to provide their service:
          </p>
          <ul>
            <li><b>Vercel</b> hosts the website and its server.</li>
            <li><b>Supabase</b> provides Google sign-in and stores files such as certificates, course pictures and partner logos.</li>
            <li><b>Google</b> provides "Sign in with Google" and the email service we send messages through.</li>
            <li><b>Razorpay</b> processes payments and partner payouts.</li>
            <li>
              <b>Sentry</b> collects error reports so we can fix problems. Reports leave out personal details by default,
              and any screen recordings of an error hide all text and pictures.
            </li>
          </ul>
          <p className="mt-2">
            Some of these providers may store or process data outside India. We may also share data when the law requires
            it, or to protect the rights and safety of our users or of Ascendera.
          </p>
        </>
      ),
    },
    {
      title: "6. Cookies and browser storage",
      content: (
        <p>
          We do not use advertising or analytics cookies. To keep you signed in, the site saves your sign-in details in your
          browser's local storage. For your security a sign-in lasts at most 24 hours, and the partner and admin areas also
          sign you out each night after midnight (India time). The site also briefly remembers which page to return you to after
          you sign in. Signing out or clearing your browser data removes this.
        </p>
      ),
    },
    {
      title: "7. Children",
      content: (
        <p>
          Our programmes are open to school and college students, so some users are under 18. A parent or guardian must
          agree before a child under 18 creates an account or enrols, and the parent or guardian may use the rights in
          section 9 on the child's behalf. We do not track children's behaviour or show them targeted advertising.
        </p>
      ),
    },
    {
      title: "8. How long we keep it",
      content: (
        <ul>
          <li>Account details: for as long as your account is open.</li>
          <li>Enrolment and certificate records: for as long as certificates may need to be checked, so a certificate can be verified later.</li>
          <li>Payment and payout records: for as long as Indian tax and accounting laws require.</li>
          <li>Enquiries and applications: for as long as needed to respond and follow up.</li>
          <li>Verification codes: 10 minutes. Error reports: for a short period, then deleted by the provider.</li>
        </ul>
      ),
    },
    {
      title: "9. Your rights",
      content: (
        <>
          <p className="mb-2">You can ask us to:</p>
          <ul>
            <li>tell you what personal data we hold about you and how we use it;</li>
            <li>correct, complete or update it;</li>
            <li>delete it, unless we must keep it by law (for example payment records);</li>
            <li>stop using it where you gave consent, by withdrawing that consent;</li>
            <li>name someone to use these rights for you if you die or cannot act.</li>
          </ul>
          <p className="mt-2">
            Email us at the address in section 12 and we will reply within 30 days. If you are not satisfied, you can
            complain to the Data Protection Board of India.
          </p>
        </>
      ),
    },
    {
      title: "10. Keeping data safe",
      content: (
        <p>
          The site only works over an encrypted connection (HTTPS), passwords are stored as salted hashes, only authorised
          staff can reach the admin area, and sign-ins expire as described in section 6. No system is perfectly
          secure, but if a breach affects your data we will tell you and the authorities as the law requires.
        </p>
      ),
    },
    {
      title: "11. Changes to this policy",
      content: (
        <p>
          We will update this page when what we collect or how we use it changes, and change the "last updated" date above.
          If a change is significant, we will also tell you by email or with a notice on the site.
        </p>
      ),
    },
    {
      title: "12. Contact and grievances",
      content: (
        <p>
          For questions, requests about your data or complaints, write to us at{" "}
          <a href={`mailto:${contact.email}`} className="font-medium text-deep underline underline-offset-2">{contact.email}</a>{" "}
          or by post to Ascendera, {contact.address}.
        </p>
      ),
    },
  ];

  return (
    <PageFrame>
      <PageHero background={headerImages.privacy} title="Privacy Policy" description={`Ascendera | Last updated: ${LAST_UPDATED}`} />

      <section className="section" aria-label="Privacy Policy">
        <div className="container-x">
          <div className="mx-auto max-w-3xl leading-relaxed">
            <p className="t-lead mb-10 text-ink/80">
              This policy explains what personal data Ascendera collects when you use our website and learning platform, why
              we collect it, who we share it with and the choices you have. By using the site you agree to this policy and to
              our <Link to="/terms-condition" className="font-medium text-deep underline underline-offset-2">Terms and Conditions</Link>.
            </p>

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

export default PrivacyPolicy;
