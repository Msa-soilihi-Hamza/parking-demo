import {
  ArrowRightIcon,
  CameraIcon,
  LockKeyholeIcon,
  LuggageIcon,
  MapPinIcon,
  NavigationIcon,
  PhoneIcon,
  PlaneIcon,
  ShieldCheckIcon,
  StarIcon,
  UserRoundCheckIcon,
} from "lucide-react";
import { Plus_Jakarta_Sans } from "next/font/google";
import Link from "next/link";
import { connection } from "next/server";
import { cache, Suspense } from "react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ContactSection } from "@/components/contact-section";
import { HeroCarousel } from "@/components/hero-carousel";
import { PriceSimulator } from "@/components/price-simulator";
import { ProcessSteps } from "@/components/process-steps";
import { SUPPORT_PHONE, SUPPORT_PHONE_HREF } from "@/lib/contact";
import { formatEuros, PRICE_TIERS } from "@/lib/pricing";
import { BANNER_PROMO_CODE } from "@/lib/promo";
import { listParkings } from "@/server/bookings";
import { getPublicOffer } from "@/server/promo-codes";
import { getReviewStats, listPublishedReviews } from "@/server/reviews";

// Hero text in a Revolut-like voice: Revolut's Aeonik Pro is a paid typeface, so this is
// a free (OFL) geometric grotesque close to it.
const heroFont = Plus_Jakarta_Sans({ subsets: ["latin"], weight: ["400", "500", "600", "700", "800"] });

/** The one highlighted phrase of a headline, in the buttons' red (same as the hero). */
const highlight = "rounded-lg bg-primary box-decoration-clone px-2 pb-1 text-primary-foreground";

const AIRPORT_CODES: Record<string, { code: string; label: string }> = {
  orly: { code: "ORY", label: "Orly" },
  cdg: { code: "CDG", label: "Roissy-CDG" },
};

const SECURITY = [
  { icon: LockKeyholeIcon, text: "Site clôturé, éclairé toute la nuit" },
  { icon: CameraIcon, text: "Vidéosurveillance continue" },
  { icon: UserRoundCheckIcon, text: "Personnel présent 24h/24" },
  { icon: ShieldCheckIcon, text: "Entrée et sortie contrôlées" },
];

// Fictional reviews, shown only until enough real ones are published (said under the section).
const FICTIONAL_REVIEWS = [
  {
    stars: 5,
    text: "Réservé en deux minutes sur mon téléphone, le prix était affiché tout de suite. Au retour, un appui sur le bouton et la navette était là.",
    name: "Sarah M.",
    trip: "Orly · septembre 2026",
  },
  {
    stars: 5,
    text: "Deux semaines à Roissy pour 166 €, navette comprise. On ne trouve pas mieux pour un long séjour.",
    name: "Thomas L.",
    trip: "Roissy-CDG · août 2026",
  },
  {
    stars: 4,
    text: "Notre vol avait deux heures de retard. Aucun stress : on a appuyé sur le bouton à la sortie des bagages, la navette est arrivée.",
    name: "Karim B.",
    trip: "Roissy-CDG · juillet 2026",
  },
  {
    stars: 5,
    text: "Petit souci pour trouver le point de rendez-vous, j'ai appelé : quelqu'un a décroché tout de suite et m'a guidé.",
    name: "Nadia H.",
    trip: "Orly · septembre 2026",
  },
  {
    stars: 5,
    text: "Voiture retrouvée exactement comme je l'avais laissée. Parking éclairé, gardé, rassurant.",
    name: "Paul D.",
    trip: "Orly · juin 2026",
  },
  {
    stars: 5,
    text: "Le lien de retour arrive par e-mail avec la réservation. Simple, clair, ça marche.",
    name: "Inès T.",
    trip: "Roissy-CDG · octobre 2026",
  },
];

/** Real reviews replace the fictional ones from this many published reviews. */
const MIN_REAL_REVIEWS = 3;

type LandingReview = { id: string; stars: number; text: string; name: string; trip: string };

const monthYear = new Intl.DateTimeFormat("fr-FR", { month: "long", year: "numeric", timeZone: "Europe/Paris" });
const oneDecimal = (n: number) => n.toLocaleString("fr-FR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

// One set of queries per request, shared by every section of the page.
const getLandingData = cache(async () => {
  await connection();
  const [parkings, published, stats, offer] = await Promise.all([
    listParkings(),
    listPublishedReviews(6),
    getReviewStats(),
    // The banner's code, applied by the quote card while it works.
    getPublicOffer(BANNER_PROMO_CODE),
  ]);

  const real = published.length >= MIN_REAL_REVIEWS;
  const reviews: LandingReview[] = real
    ? published.map((r) => ({
        id: r.id,
        stars: r.rating,
        text: r.comment,
        name: r.authorName,
        trip: `${r.parkingName.replace("Escale ", "")} · ${monthYear.format(r.createdAt)}`,
      }))
    : FICTIONAL_REVIEWS.map((r) => ({ ...r, id: r.name }));

  const cheapest = parkings.reduce<(typeof parkings)[number] | null>(
    (min, p) => (!min || p.dailyRateCents < min.dailyRateCents ? p : min),
    null,
  );
  return { parkings, offer, stats, real, reviews, cheapest };
});

export default function LandingPage() {
  return (
    // The whole page in the hero's voice: one font, heavy tight headlines.
    <div className={heroFont.className}>
      {/* Hero: the price first, the car park framed beside it */}
      <section className="relative overflow-hidden">
        <Suspense fallback={<HeroSkeleton />}>
          <Hero />
        </Suspense>
      </section>

      {/* Prices: the stay-length tiers, then the simulator */}
      <section id="tarifs" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-24 sm:px-6">
        <Suspense fallback={<Skeleton className="h-96 w-full rounded-3xl" />}>
          <Prices />
        </Suspense>
      </section>

      {/* Security */}
      <section id="securite" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-24 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <h2 className="max-w-2xl text-3xl font-extrabold leading-[1.2] tracking-[-0.035em] sm:text-4xl">
            Votre voiture, <span className={highlight}>surveillée</span> jusqu&apos;à votre retour.
          </h2>
          <p className="max-w-sm text-sm text-muted-foreground">
            À l&apos;arrivée, l&apos;accueil scanne votre QR code et note la place où votre voiture est garée. La place
            et l&apos;heure du dépôt s&apos;affichent ensuite dans votre réservation.
          </p>
        </div>
        {/* Bento: a big red card (always-on team, phone) beside the four checks, numbered */}
        <div className="mt-10 grid gap-3 sm:gap-4 lg:grid-cols-[1fr_1.25fr]">
          <div className="relative flex min-h-80 flex-col justify-between gap-10 overflow-hidden rounded-3xl bg-primary p-6 text-primary-foreground sm:p-8">
            <div
              className="absolute -right-10 -bottom-10 size-56 bg-[radial-gradient(rgb(255_255_255/0.35)_1.5px,transparent_1.5px)] bg-size-[14px_14px]"
              aria-hidden
            />
            <p className="relative text-sm font-semibold opacity-80">Jour et nuit, toute l&apos;année</p>
            <p
              className="relative text-[6.5rem] leading-[0.85] font-extrabold tracking-[-0.06em] sm:text-[9rem]"
              aria-hidden
            >
              24/7
            </p>
            <div className="relative">
              <p className="max-w-xs text-lg leading-snug font-semibold">
                Une question pendant votre voyage ? L&apos;équipe répond 24h/24.
              </p>
              <a
                href={SUPPORT_PHONE_HREF}
                className="mt-5 inline-flex h-12 items-center gap-3 rounded-full bg-white px-6 font-bold text-neutral-950 tabular-nums transition-colors hover:bg-white/90"
              >
                <PhoneIcon className="size-4 text-primary" aria-hidden />
                {SUPPORT_PHONE}
              </a>
            </div>
          </div>
          <ol className="flex flex-col border-t lg:px-4">
            {SECURITY.map(({ icon: Icon, text }, i) => (
              <li key={text} className="flex flex-1 items-center gap-5 border-b py-6 sm:gap-8">
                <span className="w-6 text-sm font-semibold text-primary tabular-nums">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="flex-1 text-lg leading-snug font-bold tracking-[-0.02em] sm:text-xl">{text}</span>
                <Icon className="size-5 shrink-0 text-muted-foreground" strokeWidth={1.5} aria-hidden />
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Customer satisfaction */}
      <Suspense fallback={<Skeleton className="mx-auto my-24 h-96 max-w-6xl" />}>
        <ReviewsSection />
      </Suspense>

      {/* Process */}
      <section id="fonctionnement" className="mx-auto max-w-6xl scroll-mt-20 px-4 pb-24 sm:px-6">
        <h2 className="max-w-3xl text-3xl font-extrabold leading-[1.2] tracking-[-0.035em] sm:text-4xl">
          Comment ça marche, <span className={highlight}>en 4 étapes.</span>
        </h2>
        <ProcessSteps />
      </section>

      {/* Where the two car parks are */}
      <section id="acces" className="mx-auto max-w-6xl scroll-mt-20 px-4 pb-24 sm:px-6">
        <Suspense fallback={<Skeleton className="h-[34rem] w-full rounded-3xl" />}>
          <Locations />
        </Suspense>
      </section>

      {/* Questions and a message to the team */}
      <section id="contact" className="mx-auto max-w-6xl scroll-mt-20 px-4 pb-24 sm:px-6">
        <ContactSection highlight={highlight} />
      </section>

      {/* Final call to action */}
      <section className="mx-auto max-w-6xl px-4 pb-24 sm:px-6">
        <div className="flex flex-col items-start justify-between gap-8 rounded-[2rem] bg-neutral-950 px-8 py-14 text-white sm:px-12 md:flex-row md:items-center dark:bg-card dark:ring-1 dark:ring-border dark:ring-inset">
          <div>
            <h2 className="text-5xl font-extrabold tracking-[-0.035em] sm:text-6xl">Bon voyage.</h2>
            <p className="mt-3 text-white/70">
              Un parking à 6 min de l&apos;aéroport, la navette avec vos bagages, une voiture surveillée jour et
              nuit.
            </p>
          </div>
          <Button
            size="lg"
            className="h-12 rounded-full px-7 text-base font-semibold"
            render={<Link href="/reserver" />}
            nativeButton={false}
          >
            Voir mon prix <ArrowRightIcon data-icon="inline-end" />
          </Button>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-10 text-sm text-muted-foreground sm:px-6">
        Démo :{" "}
        <Link href="/reservation/demo-retour" className="underline underline-offset-4 hover:text-foreground">
          tester le retour comme un client
        </Link>{" "}
      </section>
    </div>
  );
}

async function Hero() {
  const { offer, stats, cheapest } = await getLandingData();

  return (
    <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 pt-14 pb-20 sm:px-6 lg:min-h-[calc(100svh-6rem)] lg:grid-cols-[1.05fr_1fr] lg:gap-16 lg:py-10">
      <div className={heroFont.className}>
        <p className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3.5 py-1.5 text-sm font-semibold tracking-tight text-primary dark:border-primary/40 dark:bg-primary/20 dark:text-red-300">
          <PlaneIcon className="size-4" aria-hidden />
          Parking Orly &amp; Roissy-CDG
        </p>
        <h1 className="mt-5 text-4xl leading-[1.22] font-extrabold tracking-[-0.035em] sm:text-5xl">
          Garez-vous à 6 min de l&apos;aéroport.{" "}
          {/* One highlight, in the buttons' red; box-decoration-clone pads every wrapped line. */}
          <span className="rounded-lg bg-primary box-decoration-clone px-2 pb-1.5 text-primary-foreground">
            La navette vous dépose au terminal.
          </span>
        </h1>
        <p className="mt-6 text-lg leading-relaxed font-medium tracking-[-0.01em] text-muted-foreground">
          Le chauffeur vous aide à décharger vos bagages devant le terminal. Au retour, il vient vous chercher et
          les recharge avec vous.
          {cheapest && (
            <>
              {" "}
              Dès <span className="font-semibold text-foreground">{formatEuros(cheapest.dailyRateCents)}</span> les
              24 h, navette comprise.
            </>
          )}
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3">
          <Button
            size="lg"
            className="h-12 rounded-full px-7 text-base font-semibold"
            render={<Link href={offer ? `/reserver?promo=${offer.code}` : "/reserver"} />}
            nativeButton={false}
          >
            Réserver ma place <ArrowRightIcon data-icon="inline-end" />
          </Button>
        </div>
        <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-sm">
          <li className="flex items-center gap-2">
            <LuggageIcon className="size-4 text-primary" /> Aide aux bagages, aller et retour
          </li>
          <li className="flex items-center gap-2">
            <ShieldCheckIcon className="size-4 text-primary" /> Surveillé 24h/24
          </li>
          {stats.average !== null && (
            <li className="flex items-center gap-2">
              <StarIcon className="size-4 fill-primary text-primary" /> {oneDecimal(stats.average)}/5 sur {stats.count}{" "}
              avis
            </li>
          )}
        </ul>
      </div>
      <HeroVisual />
    </div>
  );
}

/** The two car parks in a carousel, a dot pattern above for depth. */
function HeroVisual() {
  return (
    <div className="relative mx-auto w-full max-w-xl lg:mr-0">
      <div
        className="absolute -top-6 -left-6 hidden size-32 bg-[radial-gradient(var(--primary)_1.5px,transparent_1.5px)] bg-size-[14px_14px] opacity-60 sm:block"
        aria-hidden
      />
      <HeroCarousel />
    </div>
  );
}

function HeroSkeleton() {
  return (
    <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 pt-14 pb-20 sm:px-6 lg:min-h-[calc(100svh-6rem)] lg:grid-cols-[1.05fr_1fr] lg:gap-16 lg:py-10">
      <div className="space-y-6">
        <Skeleton className="h-5 w-48" />
        <Skeleton className="h-[28rem] w-full rounded-[2rem]" />
        <Skeleton className="h-16 w-full max-w-lg" />
        <Skeleton className="h-12 w-52 rounded-lg" />
      </div>
      <Skeleton className="mx-auto aspect-[4/3] w-full max-w-xl rounded-3xl lg:mr-0" />
    </div>
  );
}

async function Locations() {
  const { parkings } = await getLandingData();

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h2 className="max-w-2xl text-3xl font-extrabold leading-[1.2] tracking-[-0.035em] sm:text-4xl">
          Nos deux parkings, <span className={highlight}>à 6 min des aéroports.</span>
        </h2>
        <p className="max-w-sm text-sm text-muted-foreground">
          Un parking à Orly, un autre à Roissy-CDG, chacun à 6 min de son aéroport. La navette fait le trajet jusqu&apos;à votre
          terminal, avec vos bagages.
        </p>
      </div>

      <div className="mt-10 grid gap-4 md:grid-cols-2">
        {parkings.map((p) => {
          const code = AIRPORT_CODES[p.slug];
          return (
            <article key={p.slug} className="flex flex-col overflow-hidden rounded-3xl border bg-card">
              <div className="flex flex-1 flex-col gap-5 p-6">
                <div>
                  {code && (
                    <span className="inline-flex rounded-full bg-primary/10 px-2.5 py-1 font-mono text-xs font-semibold text-primary dark:bg-primary/20 dark:text-red-300">
                      {code.code}
                    </span>
                  )}
                  <h3 className="mt-3 text-2xl font-extrabold tracking-[-0.03em]">{p.name}</h3>
                  <p className="mt-1 flex items-start gap-2 text-sm text-muted-foreground">
                    <MapPinIcon className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
                    {p.address} · aéroport {p.airport}
                  </p>
                </div>
                <dl className="grid gap-2 border-t pt-4 text-sm">
                  <div className="flex justify-between gap-4">
                    <dt className="text-muted-foreground">Trajet en navette</dt>
                    <dd className="font-semibold">6 min jusqu&apos;à l&apos;aéroport</dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-muted-foreground">Terminaux desservis</dt>
                    <dd className="text-right font-semibold">{p.terminals.join(", ")}</dd>
                  </div>
                </dl>
                <div className="mt-auto flex flex-wrap gap-3">
                  {/* Directions to the address, in Google Maps (a new tab; the app on phones). */}
                  <Button
                    className="h-11 rounded-full px-5 font-semibold"
                    render={
                      <a
                        href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(p.address)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                      />
                    }
                    nativeButton={false}
                  >
                    <NavigationIcon data-icon="inline-start" /> Y aller
                  </Button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
      <p className="mt-3 text-xs text-muted-foreground">
        Adresses fictives : marque fictive, projet de démonstration.
      </p>
    </>
  );
}

async function Prices() {
  const { parkings } = await getLandingData();

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h2 className="max-w-2xl text-3xl font-extrabold leading-[1.2] tracking-[-0.035em] sm:text-4xl">
          Plus vous partez longtemps, <span className={highlight}>moins le jour coûte.</span>
        </h2>
        <p className="max-w-sm text-sm text-muted-foreground">
          La réduction s&apos;applique toute seule selon la durée du séjour. La navette et l&apos;aide aux bagages sont
          comprises dans chaque prix.
        </p>
      </div>

      {/* The stay-length tiers, with each parking's price per day */}
      <ol className="mt-10 grid gap-3 sm:grid-cols-3 sm:gap-4">
        {PRICE_TIERS.map((tier, i) => {
          const last = i === PRICE_TIERS.length - 1;
          return (
            <li
              key={tier.fromDay}
              className={`flex flex-col justify-between gap-8 rounded-3xl p-6 ${
                last ? "bg-primary text-primary-foreground" : "border bg-card"
              }`}
            >
              <div>
                <p className={`text-sm font-semibold ${last ? "text-white/75" : "text-muted-foreground"}`}>
                  {tier.toDay === Infinity
                    ? `Dès le ${tier.fromDay}e jour`
                    : `Du ${tier.fromDay}${tier.fromDay === 1 ? "er" : "e"} au ${tier.toDay}e jour`}
                </p>
                <p className="mt-2 text-5xl font-extrabold tracking-[-0.05em] tabular-nums">
                  {tier.discount ? `-${tier.discount * 100} %` : "Prix de base"}
                </p>
              </div>
              <dl className={`space-y-1.5 border-t pt-4 text-sm ${last ? "border-white/20" : ""}`}>
                {parkings.map((p) => (
                  <div key={p.slug} className="flex justify-between gap-4">
                    <dt className={last ? "text-white/75" : "text-muted-foreground"}>
                      {AIRPORT_CODES[p.slug]?.label ?? p.name}
                    </dt>
                    <dd className="font-semibold tabular-nums">
                      {formatEuros(Math.round(p.dailyRateCents * (1 - tier.discount)))} / jour
                    </dd>
                  </div>
                ))}
              </dl>
            </li>
          );
        })}
      </ol>

      <h3 className="mt-16 text-xl font-bold tracking-tight">Calculez votre prix, aux deux aéroports</h3>
      <PriceSimulator
        parkings={parkings.map((p) => ({
          slug: p.slug,
          code: AIRPORT_CODES[p.slug]?.code ?? p.slug.toUpperCase(),
          label: AIRPORT_CODES[p.slug]?.label ?? p.name,
          dailyRateCents: p.dailyRateCents,
        }))}
      />
    </>
  );
}

async function ReviewsSection() {
  const { real, reviews, stats } = await getLandingData();
  const satisfied = Math.round(stats.satisfiedShare * 100);
  return (
    <section id="avis" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-24 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <h2 className="max-w-2xl text-3xl font-extrabold leading-[1.2] tracking-[-0.035em] sm:text-4xl">
          {stats.count > 0 ? (
            <>
              <span className={highlight}>{satisfied} %</span> de nos clients nous donnent 4 ou 5 étoiles.
            </>
          ) : (
            <>
              Ils sont <span className={highlight}>bien rentrés.</span>
            </>
          )}
        </h2>
        <p className="max-w-sm text-sm text-muted-foreground">
          Seuls les clients que la navette a ramenés peuvent noter leur séjour. Nous publions les commentaires de ceux
          qui l&apos;acceptent, quelle que soit leur note.
        </p>
      </div>

      <div className="mt-10 grid items-start gap-4 lg:grid-cols-[20rem_1fr]">
        {/* The score, kept in view beside the reviews */}
        {stats.average !== null && (
          <div className="relative overflow-hidden rounded-3xl bg-neutral-950 p-6 text-white sm:p-8 lg:sticky dark:border dark:bg-card lg:top-24">
            <div
              className="absolute -top-8 -right-8 size-40 bg-[radial-gradient(var(--primary)_1.5px,transparent_1.5px)] bg-size-[14px_14px] opacity-70"
              aria-hidden
            />
            <p className="relative text-sm font-semibold text-white/75">Note moyenne</p>
            <p className="relative mt-4 flex items-baseline gap-1">
              <span className="text-7xl font-extrabold tracking-[-0.05em] tabular-nums sm:text-8xl">
                {oneDecimal(stats.average)}
              </span>
              <span className="text-2xl font-bold text-white/70">/5</span>
            </p>
            <span className="relative mt-3 flex gap-1" aria-hidden>
              {Array.from({ length: 5 }, (_, i) => (
                <StarIcon
                  key={i}
                  className={`size-5 ${i < Math.round(stats.average ?? 0) ? "fill-white text-white" : "text-white/40"}`}
                />
              ))}
            </span>
            <p className="relative mt-2 text-sm text-white/75">sur {stats.count} avis vérifiés</p>
            <div className="relative mt-8 border-t border-white/15 pt-6">
              <div className="flex items-baseline justify-between text-sm">
                <span className="text-white/85">4 ou 5 étoiles</span>
                <span className="font-bold tabular-nums">{satisfied} %</span>
              </div>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/15">
                <div className="h-full rounded-full bg-primary" style={{ width: `${satisfied}%` }} />
              </div>
            </div>
            <Link
              href="/reserver"
              className="relative mt-8 flex h-12 items-center justify-center gap-2 rounded-full bg-white text-sm font-semibold text-neutral-950 transition-colors hover:bg-white/90"
            >
              Réserver comme eux <ArrowRightIcon className="size-4" />
            </Link>
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          {reviews.map((review) => (
            <figure key={review.id} className="flex flex-col rounded-3xl border bg-card p-6">
              <div className="flex items-start justify-between">
                <span className="text-5xl leading-none font-extrabold text-primary" aria-hidden>
                  “
                </span>
                <Stars count={review.stars} />
              </div>
              <blockquote className="mt-1 flex-1 text-[15px] leading-relaxed font-medium">{review.text}</blockquote>
              <figcaption className="mt-6 flex items-center gap-3 border-t pt-5">
                <span
                  className="grid size-10 shrink-0 place-items-center rounded-full bg-primary/10 text-sm font-bold text-primary"
                  aria-hidden
                >
                  {review.name.charAt(0)}
                </span>
                <span className="min-w-0 flex-1 text-sm">
                  <span className="block font-bold">{review.name}</span>
                  <span className="block text-muted-foreground">{review.trip}</span>
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
      <p className="mt-6 text-xs text-muted-foreground">
        {real
          ? "Avis laissés par nos clients après leur retour, publiés avec leur accord."
          : "Commentaires fictifs : projet de démonstration. La note et le nombre d'avis viennent des clients."}
      </p>
    </section>
  );
}

function Stars({ count }: { count: number }) {
  return (
    <span className="flex gap-0.5" aria-label={`${count} sur 5`}>
      {Array.from({ length: 5 }, (_, i) => (
        <StarIcon
          key={i}
          className={`size-4 ${i < count ? "fill-primary text-primary" : "text-muted-foreground/30"}`}
        />
      ))}
    </span>
  );
}
