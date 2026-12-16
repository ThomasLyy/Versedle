"use client";

import { useEffect } from "react";
import { useSession } from "@/components/account";
import { allLocalPlays, onPlaySaved, replaceLocalPlays } from "@/components/daily";
import type { Entry } from "@/lib/sync";

const put = (entries: Entry[]) =>
  fetch("/api/plays", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ entries }) });

/** Connecté : verse les parties du navigateur dans le compte et récupère celles des autres appareils, puis envoie chaque nouvelle partie.
 * En échec (hors ligne, base endormie), rien n'est perdu : le localStorage reste la référence et le prochain chargement rattrape. */
export function Sync() {
  const { data } = useSession();
  const user = data?.user.id;

  useEffect(() => {
    if (!user) return;
    let live = true;
    put(allLocalPlays())
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((j: { entries?: Entry[] }) => live && j.entries && replaceLocalPlays(j.entries))
      .catch(() => {});
    const stop = onPlaySaved((entry) => void put([entry]).catch(() => {}));
    return () => {
      live = false;
      stop();
    };
  }, [user]);

  return null;
}
