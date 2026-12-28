// 夜の「今日の記録がまだ」通知の判定（Firestore に触らない小さな関数。node で確かめやすいように分けている）
import { daysBetween } from './_push';

/** 直近この日数のあいだに1回も記録がない人には送らない（使っていない人を追いかけない） */
export const ACTIVE_WITHIN_DAYS = 30;

/** users/{uid}/days/{YYYY-MM-DD}（日本時間の日付）ごとの、納豆・豆腐・枝豆の合計回数 */
export interface DayTotal {
  date: string;
  total: number;
}

export interface Reminder {
  body: string;
}

function isDateKey(s: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(s);
}

/** today に記録がなく、直近30日に記録がある人にだけ文面を返す。送らない日は null */
export function buildReminder(days: DayTotal[], today: string): Reminder | null {
  const recorded = new Set(days.filter((d) => d.total > 0 && isDateKey(d.date)).map((d) => d.date));
  if (recorded.has(today)) return null;
  const active = Array.from(recorded).some((date) => {
    const ago = daysBetween(date, today);
    return ago >= 1 && ago <= ACTIVE_WITHIN_DAYS;
  });
  if (!active) return null;
  // 昨日までの連続日数（アプリの「◯日連続」と同じ数え方）
  let streak = 0;
  for (;;) {
    const d = new Date(`${today}T00:00:00Z`);
    d.setUTCDate(d.getUTCDate() - (streak + 1));
    if (!recorded.has(d.toISOString().slice(0, 10))) break;
    streak += 1;
  }
  const lead = streak >= 2 ? `${streak}日連続で続いています。` : '';
  return { body: `${lead}今日の納豆・豆腐・枝豆はまだです。1つだけでも記録しませんか？` };
}
