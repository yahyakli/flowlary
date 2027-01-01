"use client";

import { T, useLocale } from "@/components/locale-provider";
import { FormEvent, lazy, Suspense, useEffect, useRef, useState } from "react";
import { Bot, Send, Sparkles, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { AIMessageContent } from "@/components/dashboard/AIMessageContent";
import { Skeleton } from "@/components/ui/skeleton";

const AIInsightCard = lazy(() => import("@/components/dashboard/AIInsightCard").then(m => ({ default: m.AIInsightCard })));

type ChatRole = "user" | "assistant";
interface ChatMessage {
  id: string;
  role: ChatRole;
  content: string;
}

function createMessage(role: ChatRole, content: string): ChatMessage {
  return { id: `${Date.now()}-${Math.random().toString(36).slice(2)}`, role, content };
}

function aiTabStyle(active: boolean) {
  return [
    "inline-flex min-h-10 items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold transition-colors",
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#387554] dark:focus-visible:outline-[#C7DE78]",
    active
      ? "bg-[#245B43] text-white shadow-sm dark:bg-[#C7DE78] dark:text-[#17291E]"
      : "bg-transparent text-[#46594B] hover:bg-[#DDE6D4] hover:text-[#193329] dark:text-[#B8C8BC] dark:hover:bg-[#304439] dark:hover:text-white",
  ].join(" ");
}

export function AIChatPanel() {
  const { t: tr, locale } = useLocale();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [isSending, setIsSending] = useState(false);
  const messagesRef = useRef<HTMLDivElement>(null);
  const [view, setView] = useState<"chat" | "insights">("chat");
  const [openedInsights, setOpenedInsights] = useState(false);
  const [used, setUsed] = useState<number | null>(null);
  const [limit, setLimit] = useState(5);

  useEffect(() => {
    const loadUsage = () => {
      void fetch("/api/ai/chat", { cache: "no-store" }).then(r => r.ok ? r.json() : null)
        .then(data => { if (data) { setUsed(data.used); setLimit(data.limit); } }).catch(() => {});
    };
    loadUsage();
    const timer = window.setInterval(loadUsage, 60_000);
    window.addEventListener("focus", loadUsage);
    return () => { window.clearInterval(timer); window.removeEventListener("focus", loadUsage); };
  }, []);

  useEffect(() => {
    const panel = messagesRef.current;
    if (panel) panel.scrollTop = panel.scrollHeight;
  }, [messages]);

  async function sendMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const content = draft.trim();
    if (!content || isSending || (used !== null && used >= limit)) return;

    const nextMessages = [...messages, createMessage("user", content)];
    const reply = createMessage("assistant", "");
    setMessages([...nextMessages, reply]);
    setDraft("");
    setIsSending(true);

    const updateReply = (replyContent: string) => {
      setMessages((current) => current.map((message) =>
        message.id === reply.id ? { ...message, content: replyContent } : message
      ));
    };

    try {
      const response = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          locale,
          messages: nextMessages.slice(-10).map(({ role, content: messageContent }) => ({ role, content: messageContent })),
        }),
      });

      const reportedUsed = response.headers.get("X-Chat-Used");
      if (reportedUsed !== null) setUsed(Number(reportedUsed));
      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        if (response.status === 429) { setUsed(limit); throw new Error("You’ve reached your daily chat limit. Try again tomorrow."); }
        if (typeof data.error === "string" && data.error.includes("GROQ_API_KEY")) {
          throw new Error("AI chat isn’t configured on the server yet.");
        }
        throw new Error("I couldn’t answer that right now. Please try again.");
      }

      if (!response.body) throw new Error("The AI response stream was unavailable.");
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let answer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) {
          answer += decoder.decode();
          break;
        }
        answer += decoder.decode(value, { stream: true });
        updateReply(answer);
      }

      updateReply(answer || "I didn’t get a response. Please try again.");
    } catch (error) {
      updateReply(tr(error instanceof Error ? error.message : "I couldn’t answer that right now. Please try again."));
    } finally {
      setIsSending(false);
    }
  }

  return (
    <section className="flex h-[min(560px,calc(100dvh-2rem))] min-h-[360px] min-w-0 flex-col overflow-hidden rounded-[1.5rem] border border-line bg-white shadow-sm dark:border-[#304239] dark:bg-slate-900/50">
      <div className="flex items-start gap-3 border-b border-line p-4 sm:p-5 dark:border-[#304239]">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-evergreen/10 text-evergreen dark:bg-[#A8C96D]/10 dark:text-[#C7DE78]">
          <Sparkles aria-hidden="true" className="size-5" />
        </div>
        <div className="min-w-0">
          <h2 className="text-lg font-semibold text-ink dark:text-[#F1F5EF]"><T>Ask Flowlary</T></h2>
          <p className="mt-1 text-sm leading-5 text-ink/60 dark:text-[#AEBBB1]"><T>Ask about your recorded activity and monthly totals.</T></p>
          <p className="mt-1 text-xs text-ink/60 dark:text-[#AEBBB1]"><T>Scroll inside the conversation to read older messages.</T></p>
        </div>
      </div>

      <div className="border-b border-line px-4 py-3 dark:border-[#304239]">
        <div role="group" aria-label={tr("Ask Flowlary")} className="inline-flex max-w-full gap-1 rounded-xl border border-[#D4DDCE] bg-[#EDF0E5] p-1 dark:border-[#3B5145] dark:bg-[#202D27]">
        <button type="button" className={aiTabStyle(view === "chat")} aria-pressed={view === "chat"} onClick={() => setView("chat")}>
          <T>Ask Flowlary</T>
        </button>
        <button type="button" className={aiTabStyle(view === "insights")} aria-pressed={view === "insights"} onClick={() => { setOpenedInsights(true); setView("insights"); }}>
          <Sparkles aria-hidden="true" className="size-4" /><T>AI insights</T>
        </button>
        </div>
      </div>
      <div className={view === "chat" ? "flex min-h-0 flex-1 flex-col" : "hidden"}>
      <div ref={messagesRef} className="min-h-0 flex-1 space-y-3 overflow-x-hidden overflow-y-auto overscroll-contain cursor-ns-resize p-4" role="log" aria-live="polite" aria-label={tr("Conversation with Flowlary AI")}>
        {messages.length === 0 ? (
          <div className="flex min-h-40 flex-col items-center justify-center rounded-2xl border border-dashed border-line bg-paper/60 px-5 text-center dark:border-[#304239] dark:bg-[#202D27]/60">
            <Bot aria-hidden="true" className="size-7 text-evergreen dark:text-[#A8C96D]" />
            <p className="mt-3 text-sm font-semibold text-ink dark:text-[#F1F5EF]"><T>What would you like to understand?</T></p>
            <p className="mt-1 max-w-sm text-xs leading-5 text-ink/60 dark:text-[#AEBBB1]"><T>For example: “How did my expenses compare with my income?”</T></p>
          </div>
        ) : messages.map((message) => (
          <div key={message.id} className={`flex items-start gap-2.5 ${message.role === "user" ? "justify-end" : "justify-start"}`}>
            {message.role === "assistant" ? (
              <span className="mt-1 flex size-7 shrink-0 items-center justify-center rounded-lg bg-evergreen/10 text-evergreen dark:bg-[#A8C96D]/10 dark:text-[#C7DE78]">
                <Bot aria-hidden="true" className="size-4" />
              </span>
            ) : null}
            <div className={`max-w-[88%] min-w-0 rounded-2xl px-3.5 py-2.5 text-sm leading-6 ${message.role === "user" ? "whitespace-pre-wrap break-words bg-evergreen text-white dark:bg-[#A8C96D] dark:text-[#142018]" : "border border-line bg-paper text-ink dark:border-[#304239] dark:bg-[#202D27] dark:text-[#E8EFE8]"}`}>
              {message.content ? (
                message.role === "assistant" ? <AIMessageContent content={message.content} /> : message.content
                  ) : isSending ? tr("Thinking…") : ""}
            </div>
            {message.role === "user" ? (
              <span className="mt-1 flex size-7 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                <UserRound aria-hidden="true" className="size-4" />
              </span>
            ) : null}
          </div>
        ))}
      </div>

      <form onSubmit={sendMessage} className="flex items-end gap-2 border-t border-line p-3 sm:p-4 dark:border-[#304239]">
        <Textarea
          value={draft}
          onChange={(event) => setDraft(event.target.value.slice(0, 2000))}
          onKeyDown={(event) => {
            if (event.key !== "Enter" || event.nativeEvent.isComposing) return;
            event.preventDefault();
            if (event.ctrlKey || event.shiftKey) {
              const { selectionStart, selectionEnd } = event.currentTarget;
              const input = event.currentTarget;
              setDraft((draft.slice(0, selectionStart) + "\n" + draft.slice(selectionEnd)).slice(0, 2000));
              requestAnimationFrame(() => input.setSelectionRange(selectionStart + 1, selectionStart + 1));
            } else event.currentTarget.form?.requestSubmit();
          }}
          maxLength={2000}
          rows={2}
          placeholder={tr("Ask about your finances…")}
          aria-label={tr("Message Flowlary AI")}
          className="max-h-28 min-h-11 flex-1 resize-y rounded-xl border-line bg-paper px-3 py-2.5 text-sm text-ink dark:border-[#34483E] dark:bg-[#202D27] dark:text-[#F1F5EF]"
        />
        <Button
          type="submit"
          disabled={!draft.trim() || isSending || (used !== null && used >= limit)}
          aria-label={tr(isSending ? "Sending message" : "Send message")}
          className="size-11 rounded-xl bg-evergreen p-0 text-white hover:bg-ink dark:bg-[#A8C96D] dark:text-[#142018] dark:hover:bg-[#BDD980]"
        >
          <Send aria-hidden="true" className="size-4" />
        </Button>
      </form>
      <p className="px-4 pb-1 text-xs font-medium text-ink/70 dark:text-[#AEBBB1]" role="status">
        {tr("Daily requests")} <bdi>{used === null ? "—" : used} / {limit}</bdi>
        <T> · Enter to send · Ctrl + Enter for a new line</T>
      </p>
      <p className="px-4 pb-3 text-[11px] leading-4 text-ink/50 dark:text-[#9BAAA0]"><T>Uses your latest monthly snapshot and recent ledger entries. Educational only.</T></p>
      </div>
      {openedInsights && <div className={view === "insights" ? "min-h-0 flex-1 overflow-y-auto overscroll-contain" : "hidden"}>
        <Suspense fallback={<Skeleton className="m-4 h-24 rounded-2xl" />}><AIInsightCard embedded /></Suspense>
      </div>}
    </section>
  );
}
