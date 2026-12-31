"use client";

import { T, useLocale } from "@/components/locale-provider";
import { useEffect, useRef, useState } from "react";
import { AlertTriangle, Lightbulb, RefreshCw, Sparkles, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

interface AIInsight {
  trend: string;
  anomalies: string[];
  suggestion: string;
}

export function AIInsightCard({ embedded = false }: { embedded?: boolean }) {
  const { t: tr, locale } = useLocale();
  const [insight, setInsight] = useState<AIInsight | null>(null);
  const [hasData, setHasData] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasRequested, setHasRequested] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const refreshRequested = useRef(false);

  useEffect(() => {
    if (!hasRequested) return;
    const controller = new AbortController();

    async function loadInsight() {
      setLoading(true);
      setError(null);
      try {
        const params = new URLSearchParams({ locale });
        if (refreshRequested.current) {
          params.set("refresh", "1");
          refreshRequested.current = false;
        }
        const response = await fetch(`/api/ai/insights?${params}`, { signal: controller.signal });
        const data = await response.json();
        if (!response.ok) {
          if (response.status === 429 && typeof data.error === "string") throw new Error(data.error);
          throw new Error(data.error || "Unable to load AI insights.");
        }
        setInsight(data.insight);
        setHasData(data.hasData !== false);
      } catch (err) {
        if (controller.signal.aborted) return;
        setError(err instanceof Error ? err.message : "Unable to load AI insights.");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    void loadInsight();
    return () => controller.abort();
  }, [hasRequested, retryCount, locale]);

  return (
    <section className={embedded ? "min-w-0 p-4 sm:p-5" : "min-w-0 rounded-[1.5rem] border border-violet-200 bg-white p-4 shadow-sm sm:p-6 dark:border-violet-900/50 dark:bg-slate-900/50"}>
      <div className="flex items-start gap-3">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-violet-100 text-violet-600 dark:bg-violet-500/10 dark:text-violet-300">
          <Sparkles aria-hidden="true" className="size-5" />
        </div>
        <div className="min-w-0">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-50"><T>AI insights</T></h2>
          <p className="mt-1 text-sm leading-5 text-slate-600 dark:text-slate-400"><T>
            A short read of your recorded monthly activity.
          </T></p>
        </div>
        {!loading && !error && hasRequested && insight ? (
          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label={tr("Refresh AI insights")}
            title={tr("Refresh AI insights")}
            className="size-10 shrink-0 rounded-xl"
            onClick={() => { refreshRequested.current = true; setRetryCount((count) => count + 1); }}
          >
            <RefreshCw aria-hidden="true" className="size-4" />
          </Button>
        ) : null}
      </div>

      {!hasRequested ? (
        <div className="mt-5 rounded-2xl border border-dashed border-violet-200 bg-violet-50/50 p-4 dark:border-violet-900/40 dark:bg-violet-950/10">
          <p className="text-sm leading-6 text-slate-700 dark:text-slate-300"><T>
            Insights are only requested when you choose to review them. Flowlary reuses the saved result when it is still current.
          </T></p>
          <Button type="button" className="mt-3 min-h-10 rounded-xl bg-violet-600 text-white hover:bg-violet-700" onClick={() => setHasRequested(true)}>
            <Sparkles aria-hidden="true" className="size-4" /><T>
            Review insights
          </T></Button>
        </div>
      ) : loading ? (
        <div className="mt-5 space-y-3" aria-label={tr("Loading AI insights")}>
          <Skeleton className="h-20 rounded-2xl" />
          <Skeleton className="h-24 rounded-2xl" />
        </div>
      ) : error ? (
        <div role="status" className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200">
          <p><T>{error.includes("GROQ_API_KEY") ? "AI isn’t configured on the server yet." : error.includes("wait a minute") ? error : "AI insights are temporarily unavailable."}</T></p>
          {!error.includes("wait a minute") ? (
            <Button type="button" variant="outline" size="sm" className="mt-3" onClick={() => { refreshRequested.current = true; setRetryCount((count) => count + 1); }}>
              <RefreshCw aria-hidden="true" className="size-3.5" /><T>
              Try again
            </T></Button>
          ) : null}
        </div>
      ) : !hasData ? (
        <div className="mt-5 rounded-2xl border border-dashed border-line bg-paper/60 p-4 text-sm leading-6 text-ink/65 dark:border-[#304239] dark:bg-[#202D27]/60 dark:text-[#AEBBB1]"><T>
          Record some income and expenses to get insights based on your monthly activity.
        </T></div>
      ) : insight ? (
        <div className="mt-5 space-y-3">
          <article className="rounded-2xl border border-violet-200 bg-violet-50/80 p-4 dark:border-violet-900/40 dark:bg-violet-950/20">
            <div className="flex items-start gap-2.5">
              <TrendingUp aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-violet-600 dark:text-violet-300" />
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wide text-violet-700 dark:text-violet-300"><T>Trend</T></h3>
                <p className="mt-1 text-sm leading-6 text-slate-800 dark:text-slate-200">{insight.trend}</p>
              </div>
            </div>
          </article>

          {insight.anomalies.length > 0 ? (
            <article className="rounded-2xl border border-amber-200 bg-amber-50/80 p-4 dark:border-amber-900/40 dark:bg-amber-950/20">
              <div className="flex items-start gap-2.5">
                <AlertTriangle aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-amber-600 dark:text-amber-300" />
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wide text-amber-700 dark:text-amber-300"><T>Worth a look</T></h3>
                  <ul className="mt-1 space-y-1 text-sm leading-6 text-slate-800 dark:text-slate-200">
                    {insight.anomalies.map((anomaly, index) => <li key={`${index}-${anomaly}`}>{anomaly}</li>)}
                  </ul>
                </div>
              </div>
            </article>
          ) : null}

          <article className="rounded-2xl border border-emerald-200 bg-emerald-50/80 p-4 dark:border-emerald-900/40 dark:bg-emerald-950/20">
            <div className="flex items-start gap-2.5">
              <Lightbulb aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-emerald-700 dark:text-emerald-300" />
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wide text-emerald-800 dark:text-emerald-300"><T>Suggestion</T></h3>
                <p className="mt-1 text-sm leading-6 text-slate-800 dark:text-slate-200">{insight.suggestion}</p>
              </div>
            </div>
          </article>
          <p className="text-xs leading-5 text-slate-500 dark:text-slate-400"><T>Informational only, based on data you recorded.</T></p>
        </div>
      ) : null}
    </section>
  );
}
