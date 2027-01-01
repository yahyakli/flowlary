import { isLocale, type Locale } from "@/lib/i18n/locale";
import { refreshSnapshot } from "@/lib/ledger/refreshSnapshot";
import { withBalanceContext } from "@/lib/ai/balanceContext";
import type { SnapshotBrief } from "@/lib/ai/prompts";
import { auth } from '@/lib/auth'
import { getGroqModel } from '@/lib/ai/groq'
import { buildInsightsPrompt } from '@/lib/ai/prompts'
import connectDB from '@/lib/db/mongoose'
import { MonthlySnapshot } from '@/lib/db/models/MonthlySnapshot'
import { AiInsightsCache } from '@/lib/db/models/AiInsightsCache'
import { generateText } from 'ai'
import { z } from 'zod'

const insightResponseSchema = z.object({
  trend: z.string().min(1),
  anomalies: z.array(z.string()),
  suggestion: z.string().min(1),
})

async function parseInsightsResponse(rawText: string) {
  const trimmed = rawText.trim()
  const parsed = JSON.parse(trimmed)
  return insightResponseSchema.parse(parsed)
}

async function generateInsightForSnapshots(monthlySnapshots: SnapshotBrief[], locale: Locale) {
  const model = await getGroqModel()
  const prompt = buildInsightsPrompt(monthlySnapshots, locale)
  const result = await generateText({
    model,
    prompt,
    temperature: 0.1,
    maxOutputTokens: 400,
  })

  return parseInsightsResponse(result.text)
}

export function GET(): Promise<Response>
export function GET(request: Request): Promise<Response>
export async function GET(request?: Request): Promise<Response> {
  const session = await auth()
  if (!session?.user?.id) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    await connectDB()

    const requestedLocale = request ? new URL(request.url).searchParams.get("locale") : null;
    const locale = isLocale(requestedLocale) ? requestedLocale : "en";
    const forceRefresh = request
      ? new URL(request.url).searchParams.get('refresh') === '1'
      : false
    const monthlySnapshots = await MonthlySnapshot.find({ userId: session.user.id })
      .sort({ month: -1 })
      .limit(6)
      .lean()

    if (monthlySnapshots.length === 0) {
      return Response.json({ insight: null, cached: false, hasData: false })
    }

    const userId = session.user.id;
    const refreshed = await Promise.all(monthlySnapshots.map(snapshot => refreshSnapshot(userId, snapshot)))
    const context = await withBalanceContext(userId, refreshed.map((snapshot) => ({
      month: snapshot.month,
      totalIncome: snapshot.totalIncome ?? 0,
      totalExpenses: snapshot.totalExpenses ?? 0,
      netBalance: snapshot.netBalance ?? 0,
    })))
    const contextKey = JSON.stringify(context)
    const cacheQuery = AiInsightsCache.findOne({ userId, promptVersion: 3, locale })
    const freshCache = await cacheQuery.sort({ createdAt: -1 }).lean()
    if (freshCache?.createdAt) {
      const cacheAge = Date.now() - new Date(freshCache.createdAt).getTime()
      if (forceRefresh && cacheAge < 60_000 && freshCache.contextKey === contextKey) {
        return Response.json(
          { error: 'Please wait a minute before refreshing insights again.' },
          { status: 429, headers: { 'Retry-After': '60' } }
        )
      }
      if (!forceRefresh && cacheAge < 24 * 60 * 60 * 1000 && freshCache.contextKey === contextKey) {
        return Response.json({ insight: freshCache.result, cached: true })
      }
    }
    const insight = await generateInsightForSnapshots(context, locale)

    await AiInsightsCache.create({
      userId: session.user.id,
      result: insight,
      promptVersion: 3,
      contextKey,
      locale,
      createdAt: new Date(),
    })

    return Response.json({ insight, cached: false })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return Response.json({ error: 'AI returned malformed insights data.' }, { status: 502 })
    }

    console.error('AI insights request failed:', error)
    return Response.json({ error: (error as Error).message }, { status: 500 })
  }
}

export async function POST() {
  return Response.json({ error: 'Method not allowed' }, { status: 405 })
}
