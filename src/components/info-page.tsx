import Link from "next/link";
import { dictionaries, formatDay, type Locale } from "@/lib/i18n";
import { changelog, pages, type Block, type InfoPage as Slug } from "@/lib/pages";

/** Texte avec ses URL rendues cliquables. */
function Text({ children }: { children: string }) {
  return children.split(/(https?:\/\/\S+?)(?=[.,;:!?)]?(?:\s|$))/).map((part, i) =>
    i % 2 ? (
      <a key={i} href={part} className="text-text underline underline-offset-4 hover:no-underline">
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
      <ul key={i} className="flex list-disc flex-col gap-1.5 pl-5 marker:text-muted">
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
      <Link href={`/${lang}`} className="flex min-h-11 w-fit items-center text-sm text-muted transition hover:text-text">
        {t.allGames}
      </Link>
      <header className="enter flex flex-col gap-3">
        <h1 className="font-display text-4xl font-bold tracking-tight sm:text-5xl">{page.title}</h1>
        <p className="max-w-2xl text-lg leading-relaxed text-muted">{page.intro}</p>
      </header>
      {sections.map((s, i) => (
        <section key={s.heading} className="enter flex flex-col gap-3" style={{ "--i": i + 1 } as React.CSSProperties}>
          <h2 className="font-display text-xl font-bold tracking-tight">{s.heading}</h2>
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
