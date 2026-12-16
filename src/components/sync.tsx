"use client";

import { useEffect } from "react";
import { useSession } from "@/components/account";
import { allLocalPlays, localVersus, onPlaySaved, onVersusSaved, replaceLocalPlays, replaceLocalVersus } from "@/components/daily";
import type { VersusResult } from "@/lib/achievements";
import type { Entry } from "@/lib/sync";

/** full : synchro du chargement, le serveur renvoie tout le compte ; sinon il ne renvoie que ce qui a changé. */
const put = (entries: Entry[], versus: VersusResult[] = [], full = false) =>
  fetch("/api/plays", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ entries, versus, full }) });

/** Verse tout ce que le navigateur a dans le compte ; false si l'envoi a échoué (rien ne doit alors être effacé). */
export const pushAll = () =>
  put(allLocalPlays(), localVersus(), true)
    .then((r) => r.ok)
    .catch(() => false);

/** Connecté : verse les parties du navigateur dans le compte et récupère celles des autres appareils, puis envoie chaque nouvelle partie.
 * En échec (hors ligne, base endormie), rien n'est perdu : le localStorage reste la référence et le prochain chargement rattrape. */
export function Sync() {
  const { data } = useSession();
  const user = data?.user.id;

  useEffect(() => {
    if (!user) return;
    let live = true;
    put(allLocalPlays(), localVersus(), true)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((j: { entries?: Entry[]; versus?: VersusResult[] }) => {
        if (!live) return;
        if (j.entries) replaceLocalPlays(j.entries);
        if (j.versus) replaceLocalVersus(j.versus);
      })
      .catch(() => {});
    const stopPlays = onPlaySaved((entry) => void put([entry]).catch(() => {}));
    const stopVersus = onVersusSaved((list) => void put([], list).catch(() => {}));
    return () => {
      live = false;
      stopPlays();
      stopVersus();
    };
  }, [user]);

  return null;
}
