import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { cacheLife } from "next/cache";
import { ImageResponse } from "next/og";

// Image de partage (Open Graph), générée au build : titre à gauche, portraits à droite.

export const ogSize = { width: 1200, height: 630 };

const font = await readFile(join(process.cwd(), "src/assets/BigShoulders-Black.ttf"));

/** Portrait de public/ en PNG : le moteur de next/og ne lit pas le WebP. */
async function portrait(path: string) {
  "use cache";
  cacheLife("max"); // sinon Next régénère l'image tous les quarts d'heure en production
  // Importé ici et pas en tête : sharp ne sert qu'au build, le serveur n'a pas à le charger.
  const { default: sharp } = await import("sharp");
  // turbopackIgnore : sans lui, les milliers de portraits de public/ seraient copiés une 2e fois dans le serveur autonome.
  const png = await sharp(join(/* turbopackIgnore: true */ process.cwd(), "public", path)).resize(230, 230).png().toBuffer();
  return `data:image/png;base64,${png.toString("base64")}`;
}

/** `images` : jusqu'à 4 portraits (chemins de public/). */
export async function ogImage({ title, text, accent, images }: { title: string; text: string; accent: string; images: string[] }) {
  const faces = await Promise.all(images.slice(0, 4).map(portrait));
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "60px 60px 60px 80px",
          background: "#0d0d12",
          color: "#f2f0ea",
          borderLeft: `28px solid ${accent}`,
          fontFamily: "Big Shoulders",
          textTransform: "uppercase",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: 540, height: "100%" }}>
          <div style={{ display: "flex", fontSize: 56 }}>
            VERSE<span style={{ color: "#ffd400" }}>DLE</span>
          </div>
          <div style={{ display: "flex", fontSize: title.length > 14 ? 84 : 112, lineHeight: 0.95 }}>{title}</div>
          <div style={{ display: "flex", fontSize: 40, color: accent }}>{text}</div>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", width: 476, gap: 16 }}>
          {faces.map((src, i) => (
            // eslint-disable-next-line @next/next/no-img-element -- rendu par next/og, pas par le navigateur
            <img key={i} src={src} alt="" width={230} height={230} />
          ))}
        </div>
      </div>
    ),
    { ...ogSize, fonts: [{ name: "Big Shoulders", data: font, weight: 900 }] },
  );
}
