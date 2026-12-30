"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { Bot, Send, Sparkles, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { AIMessageContent } from "@/components/dashboard/AIMessageContent";

type ChatRole = "user" | "assistant";
interface ChatMessage {
  id: string;
  role: ChatRole;
  content: string;
}

function createMessage(role: ChatRole, content: string): ChatMessage {
  return { id: `${Date.now()}-${Math.random().toString(36).slice(2)}`, role, content };
}

export function AIChatPanel() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [isSending, setIsSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages]);

  async function sendMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const content = draft.trim();
    if (!content || isSending) return;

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
          messages: nextMessages.slice(-10).map(({ role, content: messageContent }) => ({ role, content: messageContent })),
        }),
      });

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        if (response.status === 429) throw new Error("You’ve reached the short-term chat limit. Please try again in a minute.");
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
      updateReply(error instanceof Error ? error.message : "I couldn’t answer that right now. Please try again.");
    } finally {
      setIsSending(false);
    }
  }

  return (
    <section className="flex h-[min(680px,calc(100dvh-2rem))] min-h-[440px] min-w-0 flex-col overflow-hidden rounded-[1.5rem] border border-line bg-white shadow-sm dark:border-[#304239] dark:bg-slate-900/50">
      <div className="flex items-start gap-3 border-b border-line p-4 sm:p-5 dark:border-[#304239]">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-evergreen/10 text-evergreen dark:bg-[#A8C96D]/10 dark:text-[#C7DE78]">
          <Sparkles aria-hidden="true" className="size-5" />
        </div>
        <div className="min-w-0">
          <h2 className="text-lg font-semibold text-ink dark:text-[#F1F5EF]">Ask Flowlary</h2>
          <p className="mt-1 text-sm leading-5 text-ink/60 dark:text-[#AEBBB1]">Ask about your recorded activity and monthly totals.</p>
        </div>
      </div>

      <div className="min-h-0 flex-1 space-y-3 overflow-x-hidden overflow-y-auto overscroll-contain p-4" role="log" aria-live="polite" aria-label="Conversation with Flowlary AI">
        {messages.length === 0 ? (
          <div className="flex min-h-40 flex-col items-center justify-center rounded-2xl border border-dashed border-line bg-paper/60 px-5 text-center dark:border-[#304239] dark:bg-[#202D27]/60">
            <Bot aria-hidden="true" className="size-7 text-evergreen dark:text-[#A8C96D]" />
            <p className="mt-3 text-sm font-semibold text-ink dark:text-[#F1F5EF]">What would you like to understand?</p>
            <p className="mt-1 max-w-sm text-xs leading-5 text-ink/60 dark:text-[#AEBBB1]">For example: “How did my expenses compare with my income?”</p>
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
              ) : isSending ? "Thinking…" : ""}
            </div>
            {message.role === "user" ? (
              <span className="mt-1 flex size-7 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                <UserRound aria-hidden="true" className="size-4" />
              </span>
            ) : null}
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      <form onSubmit={sendMessage} className="flex items-end gap-2 border-t border-line p-3 sm:p-4 dark:border-[#304239]">
        <Textarea
          value={draft}
          onChange={(event) => setDraft(event.target.value.slice(0, 2000))}
          maxLength={2000}
          rows={2}
          placeholder="Ask about your finances…"
          aria-label="Message Flowlary AI"
          className="max-h-28 min-h-11 flex-1 resize-y rounded-xl border-line bg-paper px-3 py-2.5 text-sm text-ink dark:border-[#34483E] dark:bg-[#202D27] dark:text-[#F1F5EF]"
        />
        <Button
          type="submit"
          disabled={!draft.trim() || isSending}
          aria-label={isSending ? "Sending message" : "Send message"}
          className="size-11 rounded-xl bg-evergreen p-0 text-white hover:bg-ink dark:bg-[#A8C96D] dark:text-[#142018] dark:hover:bg-[#BDD980]"
        >
          <Send aria-hidden="true" className="size-4" />
        </Button>
      </form>
      <p className="px-4 pb-3 text-[11px] leading-4 text-ink/50 dark:text-[#9BAAA0]">Uses your latest monthly snapshot and recent ledger entries. Educational only.</p>
    </section>
  );
}
