import { AlertTriangle, ArrowLeft } from "lucide-react";
import Logo from "../components/ui/Logo";
import { LEGAL, legalIsDraft, orPending } from "../legal/legalConfig";

// #privacy and #terms. Plain-language documents; see legal/legalConfig.js for
// the facts they depend on.
export default function LegalPage({ doc, onBack }) {
  const isPrivacy = doc === "privacy";

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900 dark:bg-stone-900 dark:text-white">
      <header className="mx-auto flex max-w-3xl items-center justify-between gap-4 px-4 py-5">
        <Logo />
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-sm text-stone-600 hover:bg-stone-200 dark:text-stone-300 dark:hover:bg-stone-800"
        >
          <ArrowLeft size={16} />
          Back
        </button>
      </header>

      <main className="mx-auto max-w-3xl px-4 pb-20">
        <nav className="mb-6 flex gap-2 text-sm" aria-label="Legal pages">
          <Tab href="#privacy" active={isPrivacy}>
            Privacy policy
          </Tab>
          <Tab href="#terms" active={!isPrivacy}>
            Terms of use
          </Tab>
        </nav>

        {legalIsDraft() && (
          <p className="mb-6 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:border-amber-900/60 dark:bg-amber-500/10 dark:text-amber-100">
            <AlertTriangle size={16} className="mt-0.5 shrink-0" />
            Draft: contact details are still being added.
          </p>
        )}

        <article className="space-y-6 rounded-2xl border border-stone-200 bg-white p-6 leading-relaxed sm:p-8 dark:border-stone-800 dark:bg-stone-800/50 [&_h2]:text-lg [&_h2]:font-semibold [&_li]:ml-5 [&_li]:list-disc [&_p]:text-stone-700 [&_ul]:space-y-1.5 [&_ul]:text-stone-700 dark:[&_p]:text-stone-300 dark:[&_ul]:text-stone-300">
          {isPrivacy ? <Privacy /> : <Terms />}
        </article>
      </main>
    </div>
  );
}

function Tab({ href, active, children }) {
  return (
    <a
      href={href}
      aria-current={active ? "page" : undefined}
      className={`rounded-full px-3.5 py-1.5 font-medium ${
        active
          ? "bg-brand-600 text-white"
          : "border border-stone-300 text-stone-600 hover:bg-white dark:border-stone-700 dark:text-stone-300 dark:hover:bg-stone-800"
      }`}
    >
      {children}
    </a>
  );
}

function Heading({ title }) {
  return (
    <div>
      <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
      <p className="mt-1 text-sm text-stone-500 dark:text-stone-400">
        Last updated {LEGAL.lastUpdated}
      </p>
    </div>
  );
}

function Contact() {
  return (
    <p>
      Person in charge of protecting personal information: {orPending(LEGAL.personInCharge)}.
      Email: {LEGAL.contactEmail ? <a className="underline" href={`mailto:${LEGAL.contactEmail}`}>{LEGAL.contactEmail}</a> : orPending("")}.
    </p>
  );
}

function Privacy() {
  return (
    <>
      <Heading title="Privacy policy" />
      <p>
        Every Penni helps you track income, expenses and taxes. This page explains, in plain
        words, what we collect, why, where it's kept and what you can do about it. It follows
        Canada's privacy law (PIPEDA) and Quebec's Law 25.
      </p>

      <section className="space-y-2">
        <h2>Who we are</h2>
        <p>Every Penni is a small business based in Canada.</p>
        <Contact />
      </section>

      <section className="space-y-2">
        <h2>What we collect</h2>
        <ul>
          <li>
            <strong>Your account:</strong> your email address and your password. The password is
            stored hashed (scrambled), never in plain text, so nobody can read it.
          </li>
          <li>
            <strong>What you enter:</strong> income, expenses, categories, budgets, and your
            settings (province, GST/HST registration and how you use the app).
          </li>
          <li>
            <strong>Technical logs:</strong> our hosting providers record basic request details
            such as IP address, browser and time, to keep the service secure and working.
          </li>
          <li>
            <strong>Consent:</strong> the date you accepted these terms and this policy.
          </li>
        </ul>
        <p>
          We don't ask for bank logins, card numbers or your social insurance number. We don't
          use advertising, trackers or cookies. Your browser stores your login session and your
          light or dark mode choice on your device.
        </p>
      </section>

      <section className="space-y-2">
        <h2>Why we use it</h2>
        <p>
          Only to run Every Penni: to show you your records and summaries, to keep your account
          secure, and to answer you if you contact us. We never sell your information or use it
          for advertising.
        </p>
      </section>

      <section className="space-y-2">
        <h2>Where it's kept and who helps us</h2>
        <p>Your information is stored and processed by these providers:</p>
        <ul>
          {LEGAL.providers.map((p) => (
            <li key={p.name}>
              <strong>{p.name}</strong> ({p.role}): {p.location}
            </li>
          ))}
        </ul>
        <p>
          This means your information is stored outside Canada, in the United States, and may be
          accessible to courts and authorities there under US law. These providers only process
          it to run the service for us.
        </p>
      </section>

      <section className="space-y-2">
        <h2>How long we keep it</h2>
        <p>
          As long as your account is open. When you delete your account, your information is
          removed from our database straight away. Copies in our database provider's automatic
          backups disappear when those backups expire, at the end of the provider's backup
          period.
        </p>
      </section>

      <section className="space-y-2">
        <h2>Your rights</h2>
        <ul>
          <li>
            <strong>See and take your data:</strong> in the app, account menu → Download my data,
            or export to CSV.
          </li>
          <li>
            <strong>Correct it:</strong> edit any record in the app, or ask us.
          </li>
          <li>
            <strong>Delete it:</strong> account menu → Delete account removes everything.
          </li>
          <li>
            <strong>Withdraw consent:</strong> stop using Every Penni and delete your account.
          </li>
          <li>
            <strong>Complain:</strong> contact us first; you can also go to the Office of the
            Privacy Commissioner of Canada or, in Quebec, the Commission d'accès à l'information.
          </li>
        </ul>
      </section>

      <section className="space-y-2">
        <h2>Security</h2>
        <p>
          Every connection is encrypted, passwords are hashed, and each account can only see its
          own records. If a breach ever puts you at risk of serious harm, we'll tell you and the
          privacy authorities as the law requires.
        </p>
      </section>

      <section className="space-y-2">
        <h2>Changes</h2>
        <p>
          If we change this policy, we'll update the date above and, for important changes, tell
          you in the app before they apply.
        </p>
      </section>
    </>
  );
}

function Terms() {
  return (
    <>
      <Heading title="Terms of use" />
      <p>
        These terms are the agreement between you and Every Penni when you use the app. By
        creating an account you accept them, together with the privacy policy.
      </p>

      <section className="space-y-2">
        <h2>Who can use Every Penni</h2>
        <p>
          You need to be at least 18 and able to agree to these terms. Every Penni is built for
          people in Canada and works in Canadian dollars.
        </p>
      </section>

      <section className="space-y-2">
        <h2>Your account</h2>
        <p>
          Keep your password to yourself; you're responsible for what happens in your account.
          Tell us if you think someone else has accessed it.
        </p>
      </section>

      <section className="space-y-2">
        <h2>What Every Penni is, and isn't</h2>
        <p>
          Every Penni is a record-keeping tool. The GST/HST figures and the T2125 summary are
          estimates based on what you've entered. They are{" "}
          <strong>not tax, legal or accounting advice</strong>. You're responsible for your own
          tax returns and filings; check the numbers with the Canada Revenue Agency or an
          accountant before you rely on them.
        </p>
      </section>

      <section className="space-y-2">
        <h2>Your data</h2>
        <p>
          What you enter is yours. You let us store and process it only to provide the service,
          as described in the privacy policy. You can download it or delete it at any time.
        </p>
      </section>

      <section className="space-y-2">
        <h2>Fair use</h2>
        <ul>
          <li>Don't use Every Penni for anything illegal.</li>
          <li>Don't try to access other people's accounts or data, or to break the service.</li>
          <li>Don't overload it with automated requests.</li>
        </ul>
        <p>We may suspend an account that breaks these rules, and will tell you why.</p>
      </section>

      <section className="space-y-2">
        <h2>Early access and prices</h2>
        <p>
          During early access every feature is free and features may change. Tracking personal
          spending will stay free. If we introduce a paid plan for the tax features, we'll tell
          you in advance and you'll choose whether to pay; nothing will be charged without your
          agreement.
        </p>
      </section>

      <section className="space-y-2">
        <h2>Availability and liability</h2>
        <p>
          We work to keep Every Penni running and your data safe, but we can't promise it will
          always be available or error-free. Keep your own copies of important records (you can
          export them any time). To the extent the law allows, we aren't liable for indirect
          losses, such as tax penalties caused by relying on the estimates. Nothing in these terms
          limits rights you have under consumer protection laws, including Quebec's.
        </p>
      </section>

      <section className="space-y-2">
        <h2>Ending</h2>
        <p>
          You can stop using Every Penni and delete your account whenever you like. If we ever
          close the service, we'll give you notice and time to download your data.
        </p>
      </section>

      <section className="space-y-2">
        <h2>Law and contact</h2>
        <p>
          These terms are governed by the laws of Canada and of the province or territory where
          you live.
        </p>
        <Contact />
      </section>
    </>
  );
}
