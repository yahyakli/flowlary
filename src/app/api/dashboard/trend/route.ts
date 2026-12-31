import { refreshSnapshot } from "@/lib/ledger/refreshSnapshot";
import { auth } from '@/lib/auth';
import connectDB from '@/lib/db/mongoose';
import { MonthlySnapshot } from '@/lib/db/models/MonthlySnapshot';

function monthStringFromDate(d: Date) {
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
}

export async function GET(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });
  }

  await connectDB();
  const userId = session.user.id;

  const url = new URL(request.url);
  let monthsParam = url.searchParams.get('months');
  const months = Math.min(24, Math.max(1, monthsParam ? parseInt(monthsParam, 10) || 6 : 6));

  const now = new Date();
  const monthsList: string[] = [];
  for (let offset = months - 1; offset >= 0; offset--) {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - offset, 1));
    monthsList.push(monthStringFromDate(d));
  }

  // Query snapshots for these months
  const findQuery = MonthlySnapshot.find({ userId: session.user.id.toString(), month: { $in: monthsList } }).lean();
  const snapshots = typeof (findQuery as any).exec === 'function' ? await (findQuery as any).exec() : await findQuery;

  const map = new Map<string, any>();
  // Older snapshots may require a ledger rebuild. Bound concurrent rebuilds
  // while avoiding a full database round trip sequence for every month.
  const rows: Array<{ _id?: unknown; month: string; totalsVersion?: number }> = snapshots || [];
  for (let i = 0; i < rows.length; i += 3) {
    const refreshed = await Promise.all(rows.slice(i, i + 3).map(raw => refreshSnapshot(userId, raw)));
    for (const snapshot of refreshed) map.set(snapshot.month, snapshot);
  }

  const results = monthsList.map((m) => {
    const s = map.get(m);
    if (!s) {
      return { month: m, totalIncome: 0, totalExpenses: 0, netBalance: 0 };
    }

    return {
      month: s.month,
      totalIncome: s.totalIncome ?? 0,
      totalExpenses: s.totalExpenses ?? 0,
      netBalance: s.netBalance ?? 0,
    };
  });

  return new Response(JSON.stringify(results), { status: 200 });
}
