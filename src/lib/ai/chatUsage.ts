import { ChatUsage } from "@/lib/db/models/ChatUsage";

export const DAILY_CHAT_LIMIT = 5;

export function chatDayKey(userId: string, now = new Date()) {
  const day = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Casablanca", year: "numeric", month: "2-digit", day: "2-digit",
  }).formatToParts(now);
  const part = (type: string) => day.find(p => p.type === type)?.value;
  return userId + ":" + [part("year"), part("month"), part("day")].join("-");
}

export async function getChatUsage(userId: string) {
  const record = await ChatUsage.findById(chatDayKey(userId)).lean();
  return { used: record?.count ?? 0, limit: DAILY_CHAT_LIMIT };
}

export async function takeChatRequest(userId: string) {
  const id = chatDayKey(userId);
  await ChatUsage.updateOne({ _id: id }, { $setOnInsert: { count: 0 } }, { upsert: true });
  const record = await ChatUsage.findOneAndUpdate(
    { _id: id, count: { $lt: DAILY_CHAT_LIMIT } },
    { $inc: { count: 1 } }, { new: true }
  ).lean();
  return record ? { used: record.count, limit: DAILY_CHAT_LIMIT } : null;
}
