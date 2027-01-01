"use client";

import { useEffect, useState } from "react";
import { Pencil, Trash2, Wallet, CalendarDays } from "lucide-react";
import { T, useLocale } from "@/components/locale-provider";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatCurrency } from "@/lib/utils/currency";
import { MoneyText } from "@/components/money-text";

type Income = { _id: string; source: string; amount: number; date: string; notes?: string };

export function ManageIncomeDialog({ onChanged }: { onChanged?: () => void }) {
  const { t: tr } = useLocale();
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<Income[]>([]);
  const [editing, setEditing] = useState<Income | null>(null);
  const [deleting, setDeleting] = useState<Income | null>(null);
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function load() {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/income", { cache: "no-store" });
      if (!response.ok) throw new Error();
      const data = await response.json();
      setItems(data.incomes ?? []);
    } catch {
      setError(tr("Unable to load income."));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (open) void load();
    // Reload each time the dialog opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  async function submit(method: "PATCH" | "DELETE") {
    const item = method === "PATCH" ? editing : deleting;
    if (!item || busy) return;
    if (method === "PATCH" && (!item.source.trim() || !Number.isFinite(item.amount) || item.amount < 0.01 || !item.date)) {
      setError(tr("Enter a source, date and positive amount."));
      return;
    }
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/income/" + item._id, {
        method,
        ...(method === "PATCH" ? {
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ source: item.source.trim(), amount: item.amount, date: item.date, notes: item.notes ?? "" }),
        } : {}),
      });
      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(response.status === 409 ? data.error : tr("Unable to update income."));
      }
      setEditing(null);
      setDeleting(null);
      onChanged?.();
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : tr("Unable to update income."));
    } finally {
      setBusy(false);
    }
  }

  return <Dialog open={open} onOpenChange={value => {
    if (busy) return;
    setOpen(value);
    if (!value) { setEditing(null); setDeleting(null); setError(""); }
  }}>
    <DialogTrigger asChild><Button variant="outline" className="h-11 w-full rounded-xl border-line px-4 font-semibold dark:border-[#3B5145]"><Pencil className="size-4" /><T>Manage income</T></Button></DialogTrigger>
    <DialogContent className="flex max-h-[90dvh] flex-col gap-0 overflow-hidden rounded-[1.75rem] border border-line bg-white p-0 shadow-2xl dark:border-[#304239] dark:bg-[#18231F] sm:max-w-lg">
      <div className="border-b border-line bg-paper/70 p-5 pe-14 dark:border-[#304239] dark:bg-[#202D27] sm:p-6 sm:pe-14">
        <DialogHeader className="flex-row items-start gap-3">
          <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-evergreen text-white dark:bg-[#C7DE78] dark:text-[#17291E]"><Wallet className="size-6" /></div>
          <div className="space-y-1">
            <DialogTitle className="text-2xl font-bold tracking-tight"><T>Manage income</T></DialogTitle>
            <p className="text-sm leading-5 text-muted-foreground"><T>Review and update your recorded income.</T></p>
          </div>
        </DialogHeader>
      </div>
      <div className="min-h-0 space-y-4 overflow-y-auto overscroll-contain p-5 sm:p-6">
        {error && <p role="alert" className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700 dark:bg-rose-950/30 dark:text-rose-300">{error}</p>}
        {loading && <p className="text-muted-foreground"><T>Loading…</T></p>}
        {editing ? <form className="space-y-4" onSubmit={event => { event.preventDefault(); void submit("PATCH"); }}>
          <div className="space-y-2"><Label htmlFor="income-source"><T>Income Source</T></Label>
            <Input className="h-12 rounded-xl" id="income-source" value={editing.source} onChange={e => setEditing({ ...editing, source: e.target.value })} required /></div>
          <div className="space-y-2"><Label htmlFor="income-amount"><T>Amount (MAD)</T></Label>
            <Input className="h-12 rounded-xl text-lg font-semibold" id="income-amount" type="number" step="0.01" min="0.01" required value={Number.isNaN(editing.amount) ? "" : editing.amount}
              onChange={e => setEditing({ ...editing, amount: e.target.valueAsNumber })} /></div>
          <div className="space-y-2"><Label htmlFor="income-date"><T>Date</T></Label>
            <Input className="h-12 rounded-xl" id="income-date" type="date" required value={editing.date.slice(0, 10)} onChange={e => setEditing({ ...editing, date: e.target.value })} /></div>
          <div className="space-y-2"><Label htmlFor="income-notes"><T>Notes</T></Label>
            <Input className="h-12 rounded-xl" id="income-notes" value={editing.notes ?? ""} onChange={e => setEditing({ ...editing, notes: e.target.value })} /></div>
          <div className="flex gap-2 border-t border-line pt-4">
            <Button type="submit" className="h-11 flex-1 rounded-xl bg-evergreen text-white hover:bg-ink dark:bg-[#C7DE78] dark:text-[#17291E]" disabled={busy}><T>Save changes</T></Button>
            <Button type="button" className="h-11 rounded-xl" variant="outline" disabled={busy} onClick={() => { setEditing(null); setError(""); }}><T>Cancel</T></Button>
          </div>
        </form> : deleting ? <div className="space-y-4">
          <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-rose-800 dark:border-rose-900 dark:bg-rose-950/30 dark:text-rose-300">
            <p className="font-semibold"><T>Delete this income?</T></p>
            <p className="mt-1 text-sm">{deleting.source} · <MoneyText value={formatCurrency(deleting.amount)} /></p>
          </div>
          <div className="flex gap-2"><Button className="h-11 flex-1 rounded-xl" variant="destructive" disabled={busy} onClick={() => void submit("DELETE")}><T>Delete</T></Button>
            <Button className="h-11 rounded-xl" variant="outline" disabled={busy} onClick={() => { setDeleting(null); setError(""); }}><T>Cancel</T></Button></div>
        </div> : <div className="space-y-3">
          {!loading && !items.length && <p className="rounded-2xl bg-paper/70 p-5 text-center text-muted-foreground dark:bg-[#202D27]"><T>No income recorded.</T></p>}
          {items.map(item => <div key={item._id} className="flex flex-wrap items-center gap-3 border-b border-line py-4 first:pt-1 last:border-b-0 last:pb-0 dark:border-[#304239]">
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold text-ink dark:text-[#F1F5EF]">{item.source}</p>
              <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground"><CalendarDays className="size-3.5" />{item.date.slice(0, 10)}</p>
              <p className="mt-2 text-sm font-semibold tabular-nums text-evergreen dark:text-[#C7DE78]"><MoneyText value={formatCurrency(item.amount)} /></p>
            </div>
            <div className="flex gap-1">
              <Button size="icon" className="size-10 rounded-xl" variant="outline" aria-label={tr("Edit") + " " + item.source} onClick={() => { setEditing(item); setError(""); }}><Pencil className="size-4" /></Button>
              <Button size="icon" className="size-10 rounded-xl text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/30" variant="ghost" aria-label={tr("Delete") + " " + item.source} onClick={() => { setDeleting(item); setError(""); }}><Trash2 className="size-4" /></Button>
            </div>
          </div>)}
        </div>}
      </div>
    </DialogContent>
  </Dialog>;
}
