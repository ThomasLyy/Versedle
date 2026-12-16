import { BackLink, PageHeader } from "@/components/ui";
import { dictionaries, formatDay, type Locale } from "@/lib/i18n";
import { changeKinds, changelog, pages, type Block, type InfoPage as Slug } from "@/lib/pages";
import { alternates } from "@/lib/seo";
import { SITE } from "@/lib/site";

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

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-10 px-5 pb-8 pt-6">
      <BackLink href={`/${lang}`}>{t.home}</BackLink>
      <PageHeader title={page.title} text={page.intro} />
      {slug === "donate" && (
        <a href={SITE.donate} className="btn btn-brand w-fit">
          {lang === "fr" ? "Faire un don sur Ko-fi" : "Donate on Ko-fi"}
        </a>
      )}
      {slug === "updates"
        ? changelog.map((e) => (
            <section key={e.date + e.title.en} className="flex flex-col gap-3 border-l-4 border-brand pl-5">
              <h2 className="headline text-3xl">
                {formatDay(e.date, lang)} · {e.title[lang]}
              </h2>
              <ul className="flex flex-col gap-2 leading-relaxed text-muted">
                {e.items.map((item) => (
                  <li key={item.en}>
                    <span className="label mr-2 text-brand">{changeKinds[item.kind][lang]}</span>
                    {item[lang]}
                  </li>
                ))}
              </ul>
            </section>
          ))
        : page.sections.map((s) => (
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
  return { title: page.title, description: page.intro, alternates: alternates(lang, `/${slug}`) };
}
