import Link from "next/link";
import { dictionaries, formatDay, type Locale } from "@/lib/i18n";
import { changelog, pages, type Block, type InfoPage as Slug } from "@/lib/pages";

/** Texte avec ses URL rendues cliquables. */
function Text({ children }: { children: string }) {
  return children.split(/(https?:\/\/\S+?)(?=[.,;:!?)]?(?:\s|$))/).map((part, i) =>
    i % 2 ? (
      <a key={i} href={part} className="text-text underline decoration-brand decoration-2 underline-offset-4 hover:text-brand">
        {part}
      </a>
    ) : (
      part
    ),
  );
}

function Blocks({ blocks }: { blocks: Block[] }) {
  return blocks.map((b, i) =>
    typeof b === "string" ? (
      <p key={i}>
        <Text>{b}</Text>
      </p>
    ) : (
      <ul key={i} className="flex list-[square] flex-col gap-1.5 pl-5 marker:text-brand">
        {b.list.map((item) => (
          <li key={item}>
            <Text>{item}</Text>
          </li>
        ))}
      </ul>
    ),
  );
}

/** Page d'information du pied de page (À propos, Confidentialité…). */
export function InfoPage({ slug, lang }: { slug: Slug; lang: Locale }) {
  const t = dictionaries[lang];
  const page = pages[slug][lang];
  const sections =
    slug === "updates"
      ? changelog.map((e) => ({ heading: `${formatDay(e.date, lang)} · ${e.title[lang]}`, body: [{ list: e.items[lang] }] }))
      : page.sections;

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-10 px-5 pb-8 pt-6">
      <Link href={`/${lang}`} className="flex min-h-11 w-fit items-center text-sm font-semibold uppercase tracking-wide text-muted transition hover:text-text">
        {t.backHome}
      </Link>
      <header className="flex flex-col gap-4">
        <h1 className="headline text-6xl sm:text-7xl">{page.title}</h1>
        <p className="max-w-2xl text-lg leading-relaxed text-muted">{page.intro}</p>
      </header>
      {sections.map((s) => (
        <section key={s.heading} className="flex flex-col gap-3 border-l-4 border-brand pl-5">
          <h2 className="headline text-3xl">{s.heading}</h2>
          <div className="flex flex-col gap-3 leading-relaxed text-muted">
            <Blocks blocks={s.body} />
          </div>
        </section>
      ))}
    </main>
  );
}

export function infoMetadata(slug: Slug, lang: Locale) {
  const page = pages[slug][lang];
  return { title: page.title, description: page.intro };
}
