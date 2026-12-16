import type { Pool } from "pg";
import type { Leaderboard, LeaderboardEntry } from "@/lib/leaderboard";

export const TOP = 50;
/** Trouvé du premier coup sur au moins 3 des 7 derniers jours d'un même univers : trop rare pour être de la chance,
 * c'est le signe d'une réponse cherchée ailleurs (navigation privée, script). La victoire en 1 essai du jour est alors écartée. */
const ONE_SHOT_DAYS = 3;
const WINDOW_DAYS = 7;

/** Classement du jour d'un univers : moins d'essais d'abord, puis le plus rapide ; rang partagé en cas d'égalité stricte.
 * Seuls les joueurs qui ont choisi un pseudo y figurent. */
export async function leaderboard(pool: Pool, slug: string, day: string, user: string | null): Promise<Leaderboard> {
  const { rows } = await pool.query<LeaderboardEntry & { user_id: string; total: number }>(
    `with board as (
       select r.user_id, coalesce(u."displayUsername", u.username) as pseudo,
              cardinality(r.guesses) as attempts,
              greatest(0, floor(extract(epoch from (r.won_at - r.started_at))))::int as seconds
       from ranked r join "user" u on u.id = r.user_id
       where r.slug = $1 and r.day = $2 and r.eligible and r.won_at is not null and not r.revealed and u.username is not null
         and not (
           cardinality(r.guesses) = 1
           and (select count(*) from ranked o
                where o.user_id = r.user_id and o.slug = r.slug and o.eligible and o.won_at is not null
                  and cardinality(o.guesses) = 1 and o.day > $2::date - $5::int and o.day <= $2::date) >= $6
         )
     ), ranked_board as (
       select *, rank() over (order by attempts, seconds)::int as rank, count(*) over ()::int as total from board
     )
     select user_id, pseudo, attempts, seconds, rank, total from ranked_board
     where rank <= $3 or user_id = $4
     order by rank, pseudo`,
    [slug, day, TOP, user ?? "", WINDOW_DAYS, ONE_SHOT_DAYS],
  );
  const mine = rows.find((r) => r.user_id === user);
  return {
    day,
    total: rows[0]?.total ?? 0,
    top: rows.filter((r) => r.rank <= TOP).slice(0, TOP).map(({ rank, pseudo, attempts, seconds }) => ({ rank, pseudo, attempts, seconds })),
    ...(mine && { me: { rank: mine.rank, attempts: mine.attempts, seconds: mine.seconds } }),
  };
}
