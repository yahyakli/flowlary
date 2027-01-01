import { getChatUsage, takeChatRequest, DAILY_CHAT_LIMIT } from "@/lib/ai/chatUsage";
import { refreshSnapshot } from "@/lib/ledger/refreshSnapshot";
import { balanceForPeriod, getOpeningBalance } from "@/lib/ledger/carryBalance";
import { streamText } from 'ai'
import { auth } from '@/lib/auth'
import { getGroqModel } from '@/lib/ai/groq'
import { buildChatSystemPrompt } from '@/lib/ai/prompts'
import connectDB from '@/lib/db/mongoose'
import { MonthlySnapshot } from '@/lib/db/models/MonthlySnapshot'
import { LedgerEntry } from '@/lib/db/models/LedgerEntry'
import { z } from 'zod'

const chatMessageSchema = z.object({
  role: z.enum(['user', 'assistant']),
  content: z.string().trim().min(1).max(2000),
})

const chatRequestSchema = z.object({
  locale: z.enum(["en", "fr", "ar"]).default("en"),
  message: z.string().trim().min(1).max(2000).optional(),
  messages: z.array(chatMessageSchema).max(12).optional(),
}).refine((value) => Boolean(value.message || value.messages?.length), {
  message: 'Enter a message to continue.',
})

export async function GET() {
  const session = await auth()
  if (!session?.user?.id) return Response.json({ error: 'Unauthorized' }, { status: 401 })
  await connectDB()
  return Response.json(await getChatUsage(session.user.id), { headers: { 'Cache-Control': 'no-store' } })
}

export async function POST(request: Request) {
  const session = await auth()
  if (!session?.user?.id) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const body = await request.json()
    const parsed = chatRequestSchema.parse(body)

    await connectDB()
    const usage = await takeChatRequest(session.user.id)
    if (!usage) return Response.json(
      { error: 'Daily chat limit reached.', used: DAILY_CHAT_LIMIT, limit: DAILY_CHAT_LIMIT }, { status: 429 }
    )

    const rawSnapshot = await MonthlySnapshot.findOne({ userId: session.user.id }).sort({ month: -1 }).lean()
    const latestSnapshot = rawSnapshot ? await refreshSnapshot(session.user.id, rawSnapshot) : null
    const openingBalance = latestSnapshot ? await getOpeningBalance(session.user.id, latestSnapshot.month) : 0
    const recentEntries = await LedgerEntry.find({ userId: session.user.id })
      .sort({ createdAt: -1 })
      .limit(20)
      .lean()

    const userContext = {
      userName: session.user.name ?? undefined,
      latestSnapshot: latestSnapshot
        ? {
            month: latestSnapshot.month,
            totalIncome: latestSnapshot.totalIncome ?? 0,
            totalExpenses: latestSnapshot.totalExpenses ?? 0,
            netBalance: latestSnapshot.netBalance ?? 0,
            openingBalance,
            availableBalance: balanceForPeriod(openingBalance, latestSnapshot.netBalance ?? 0),
            expenseByCategory: latestSnapshot.expenseByCategory ? Object.fromEntries(Object.entries(latestSnapshot.expenseByCategory)) : undefined,
            savingsRate: latestSnapshot.savingsRate ?? 0,
          }
        : undefined,
      recentLedgerEntries: recentEntries.map((entry) => ({
        date: new Date(entry.date).toISOString().slice(0, 10),
        type: entry.type,
        category: entry.category ?? undefined,
        amountIn: entry.amountIn ?? 0,
        amountOut: entry.amountOut ?? 0,
        note: entry.note ?? undefined,
      })),
    }

    const model = await getGroqModel()
    const result = streamText({
      model,
      system: buildChatSystemPrompt(userContext, parsed.locale),
      messages: parsed.messages?.length
        ? parsed.messages
        : [{ role: 'user' as const, content: parsed.message! }],
      temperature: 0.2,
      maxOutputTokens: 400,
    })

    const response = result.toTextStreamResponse()
    response.headers.set('X-Chat-Used', String(usage.used))
    return response
  } catch (error) {
    if (error instanceof z.ZodError) {
      return Response.json({ error: error.flatten().fieldErrors }, { status: 400 })
    }

    return Response.json({ error: (error as Error).message }, { status: 500 })
  }
}
