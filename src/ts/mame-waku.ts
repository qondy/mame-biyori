// まめ日和のワクワク要素: 食べた日とアレンジの積み上げで、ランク（称号）が上がる。
// 保存データは増やさず、記録（days）から計算する。
import { DayLog } from './types';
import { isAchieved } from './stats';
import { RankDef, RankState, rankOf } from './wakuwaku';

export const RANKS: RankDef[] = [
  { name: 'まめ見習い', min: 0 },
  { name: 'まめ好き', min: 60 },
  { name: 'まめ名人', min: 160 },
  { name: 'まめ博士', min: 320 },
  { name: 'まめ仙人', min: 560 },
  { name: 'まめの神様', min: 900 },
];

export const XP_HINT = '達成した日 +10 / アレンジを食べた回数 +3';

/** 経験値 = 達成した日（納豆・豆腐・枝豆のどれか）×10 + アレンジを食べた回数×3 */
export function computeRank(days: Map<string, DayLog>): RankState {
  let xp = 0;
  days.forEach((d) => {
    if (isAchieved(d.counts)) xp += 10;
    Object.values(d.recipes).forEach((n) => {
      if (typeof n === 'number' && n > 0) xp += n * 3;
    });
  });
  return rankOf(xp, RANKS);
}
