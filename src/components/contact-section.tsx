"use client";

import { CheckIcon, Loader2Icon, PhoneIcon, PlusIcon } from "lucide-react";
import { useActionState, useState } from "react";
import { sendContactAction, type ContactFormState } from "@/app/(site)/contact-action";
import { useFormValidation } from "@/components/use-form-validation";
import { SUPPORT_PHONE_HREF } from "@/lib/contact";
import { cn } from "@/lib/utils";
import { CONTACT_MESSAGE_MAX_LENGTH, contactSchema } from "@/lib/validation";
import posthog from "posthog-js";

/** Answers the landing page already gives elsewhere, gathered in one place. */
const FAQ = [
  {
    q: "À quelle distance de l'aéroport est le parking ?",
    a: "À 6 minutes en navette, à Orly comme à Roissy-CDG. Le chauffeur vous dépose devant votre terminal.",
  },
  {
    q: "La navette est-elle comprise dans le prix ?",
    a: "Oui, à l'aller comme au retour. Le chauffeur vous dépose devant votre terminal et vous aide à décharger vos bagages, puis il vient vous chercher au retour et les recharge avec vous.",
  },
  {
    q: "Comment la navette vient-elle me chercher au retour ?",
    a: "Une fois vos bagages récupérés, ouvrez votre réservation (le lien est dans l'e-mail de confirmation) et appuyez sur « J'ai mes bagages ». L'équipe reçoit votre terminal et vous suivez l'arrivée de la navette en direct.",
  },
  {
    q: "Mon vol a du retard, que se passe-t-il ?",
    a: "La navette part quand vous appuyez sur le bouton, pas à une heure fixe : un retard d'avion ne vous fait pas manquer votre navette.",
  },
  {
    q: "Comment fonctionnent les réductions ?",
    a: "Elles dépendent de la durée du séjour et s'appliquent toutes seules : -20 % sur chaque jour du 4e au 7e, -40 % dès le 8e. Un code promo s'ajoute au moment du paiement.",
  },
  {
    q: "Ma voiture est-elle en sécurité ?",
    a: "Le site est clôturé et éclairé toute la nuit, sous vidéosurveillance, avec du personnel présent 24h/24 et des entrées et sorties contrôlées. À l'arrivée, l'accueil note la place où votre voiture est garée.",
  },
  {
    q: "Faut-il créer un compte pour réserver ?",
    a: "Oui, il se crée pendant la réservation : avec Google ou avec un code reçu par e-mail. Il regroupe vos réservations dans « Mon espace ».",
  },
];

const FIELD =
  "w-full rounded-full border border-white/10 bg-white/[0.07] px-5 text-[15px] text-white outline-none transition-colors placeholder:text-white/40 focus:border-red-400/70 focus:bg-white/10 aria-invalid:border-red-400";

/**
 * Questions on the left, a message to the team on the right. The form is e-mailed to
 * the team (who answer by e-mail); the phone line stays for anything urgent.
 */
export function ContactSection({ highlight }: { highlight: string }) {
  const [round, setRound] = useState(0);

  return (
    <div className="grid items-start gap-12 lg:grid-cols-2 lg:gap-16">
      <div>
        <h2 className="text-3xl font-extrabold leading-[1.2] tracking-[-0.035em] sm:text-4xl">
          Une question ? <span className={highlight}>On vous répond.</span>
        </h2>
        <p className="mt-5 max-w-md text-muted-foreground">
          Les réponses aux questions qu&apos;on nous pose le plus. Pour le reste, écrivez-nous.
        </p>
        <div className="mt-10 border-t">
          {FAQ.map(({ q, a }) => (
            <details key={q} className="group border-b">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-lg leading-snug font-bold tracking-[-0.02em] [&::-webkit-details-marker]:hidden">
                {q}
                <PlusIcon
                  className="size-5 shrink-0 text-primary transition-transform duration-200 group-open:rotate-45"
                  aria-hidden
                />
              </summary>
              <p className="-mt-1 pb-6 leading-relaxed text-muted-foreground">{a}</p>
            </details>
          ))}
        </div>
      </div>

      {/* A new round remounts the form, empty, after "Écrire un autre message". */}
      <ContactForm key={round} onAgain={() => setRound((r) => r + 1)} />
    </div>
  );
}

function ContactForm({ onAgain }: { onAgain: () => void }) {
  const [state, formAction, pending] = useActionState<ContactFormState, FormData>(sendContactAction, {});
  const check = useFormValidation(contactSchema, state.fieldErrors);
  const [length, setLength] = useState(state.values?.message?.length ?? 0);

  return (
    <div className="relative overflow-hidden rounded-[2rem] bg-neutral-950 p-6 text-white sm:p-10 lg:sticky lg:top-24 dark:bg-card dark:ring-1 dark:ring-white/10">
      <div
        className="absolute -top-8 -right-8 size-40 bg-[radial-gradient(var(--primary)_1.5px,transparent_1.5px)] bg-size-[14px_14px] opacity-70"
        aria-hidden
      />

      {state.sent ? (
        <div className="relative py-10 text-center" role="status">
          <span className="mx-auto grid size-14 place-items-center rounded-full bg-primary text-primary-foreground">
            <CheckIcon className="size-6" />
          </span>
          <p className="mt-6 text-2xl font-extrabold tracking-[-0.03em]">Message envoyé.</p>
          <p className="mx-auto mt-2 max-w-xs text-white/65">On vous répond par e-mail, à l&apos;adresse indiquée.</p>
          <button
            type="button"
            onClick={onAgain}
            className="mt-8 text-sm font-semibold text-white/80 underline-offset-4 hover:text-white hover:underline"
          >
            Écrire un autre message
          </button>
        </div>
      ) : (
        <form
          action={formAction}
          onSubmit={(event) => {
            check.onSubmit(event);
            if (!event.defaultPrevented) posthog.capture("contact_message_submitted");
          }}
          onInput={check.onInput}
          noValidate
          className="relative space-y-4"
        >
          <div className="mb-8">
            <p className="text-2xl font-extrabold tracking-[-0.03em] sm:text-3xl">Écrivez-nous</p>
            <p className="mt-2 text-sm text-white/60">
              Un renseignement avant de réserver ? Laissez-nous votre question, on vous répond par e-mail.
            </p>
          </div>

          {/* Hidden from people: only a robot fills it (the action then sends nothing). */}
          <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Votre nom" error={check.errorFor("name")}>
              <input
                name="name"
                autoComplete="name"
                maxLength={80}
                defaultValue={state.values?.name}
                placeholder="Votre nom"
                aria-invalid={Boolean(check.errorFor("name"))}
                className={cn(FIELD, "h-12")}
              />
            </Field>
            <Field label="Votre e-mail" error={check.errorFor("email")}>
              <input
                name="email"
                type="email"
                autoComplete="email"
                maxLength={254}
                defaultValue={state.values?.email}
                placeholder="Votre e-mail"
                aria-invalid={Boolean(check.errorFor("email"))}
                className={cn(FIELD, "h-12")}
              />
            </Field>
          </div>

          <Field label="Votre message" error={check.errorFor("message")}>
            <textarea
              name="message"
              rows={5}
              maxLength={CONTACT_MESSAGE_MAX_LENGTH}
              defaultValue={state.values?.message}
              onChange={(e) => setLength(e.target.value.length)}
              placeholder="Votre question : dates, parking, navette…"
              aria-invalid={Boolean(check.errorFor("message"))}
              className={cn(FIELD, "resize-none rounded-3xl py-4 leading-relaxed")}
            />
          </Field>
          <p className="-mt-2 text-right text-xs text-white/40 tabular-nums">
            {length}/{CONTACT_MESSAGE_MAX_LENGTH}
          </p>

          {state.error && (
            <p className="text-sm text-red-300" role="alert">
              {state.error}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
            <a
              href={SUPPORT_PHONE_HREF}
              className="inline-flex items-center gap-2 text-sm text-white/60 transition-colors hover:text-white"
            >
              <PhoneIcon className="size-4 text-red-400" aria-hidden /> Ou par téléphone
            </a>
            <button
              type="submit"
              disabled={pending}
              className="inline-flex h-12 items-center gap-2 rounded-full bg-primary px-7 font-semibold text-primary-foreground shadow-lg shadow-primary/25 transition-colors hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-red-400 focus-visible:outline-none disabled:opacity-60"
            >
              {pending && <Loader2Icon className="size-4 animate-spin" />}
              Envoyer mon message
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

/** A label read by screen readers (the placeholder shows it), and the field's error. */
function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="sr-only">{label}</span>
      {children}
      {error && <span className="mt-1.5 block px-4 text-xs text-red-300">{error}</span>}
    </label>
  );
}
