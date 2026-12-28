// 毎晩21時ごろ（Vercel Cron・UTC 12時）、今日の記録がまだの人に知らせる。直近30日に記録がない人には送らない
import { FieldPath } from 'firebase-admin/firestore';
import { runCron, jstToday } from './_push';
import type { Req, Res } from './_push';
import { ACTIVE_WITHIN_DAYS, buildReminder } from './_reminder';
import type { DayTotal } from './_reminder';

const count = (v: unknown): number => (typeof v === 'number' && v > 0 ? Math.floor(v) : 0);

export default function handler(req: Req, res: Res): Promise<void> {
  return runCron(req, res, async (db, uid, today) => {
    // 日付（ドキュメントID）で直近30日ぶんだけ読む
    const from = jstToday(new Date(Date.parse(`${today}T12:00:00+09:00`) - ACTIVE_WITHIN_DAYS * 86_400_000));
    const snap = await db
      .collection('users')
      .doc(uid)
      .collection('days')
      .where(FieldPath.documentId(), '>=', from)
      .where(FieldPath.documentId(), '<=', today)
      .get();
    const days: DayTotal[] = snap.docs.map((d) => {
      const data = d.data();
      return { date: d.id, total: count(data.natto) + count(data.tofu) + count(data.edamame) };
    });
    const reminder = buildReminder(days, today);
    if (!reminder) return null;
    return { title: 'まめ日和', body: reminder.body, tag: 'daily-reminder' };
  });
}
