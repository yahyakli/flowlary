"use client";

import { useEffect, useState } from "react";
import { Pencil, Trash2 } from "lucide-react";
import { T, useLocale } from "@/components/locale-provider";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatCurrency } from "@/lib/utils/currency";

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
    <DialogContent className="max-h-[85dvh] overflow-y-auto sm:max-w-lg">
      <DialogHeader><DialogTitle><T>Manage income</T></DialogTitle></DialogHeader>
      {error && <p role="alert" className="text-sm text-rose-600 dark:text-rose-400">{error}</p>}
      {loading && <p><T>Loading…</T></p>}
      {editing ? <form className="space-y-3" onSubmit={event => { event.preventDefault(); void submit("PATCH"); }}>
        <Label htmlFor="income-source"><T>Income Source</T></Label>
        <Input id="income-source" value={editing.source} onChange={e => setEditing({ ...editing, source: e.target.value })} required />
        <Label htmlFor="income-amount"><T>Amount (MAD)</T></Label>
        <Input id="income-amount" type="number" step="0.01" min="0.01" required value={Number.isNaN(editing.amount) ? "" : editing.amount}
          onChange={e => setEditing({ ...editing, amount: e.target.valueAsNumber })} />
        <Label htmlFor="income-date"><T>Date</T></Label>
        <Input id="income-date" type="date" required value={editing.date.slice(0, 10)} onChange={e => setEditing({ ...editing, date: e.target.value })} />
        <Label htmlFor="income-notes"><T>Notes</T></Label>
        <Input id="income-notes" value={editing.notes ?? ""} onChange={e => setEditing({ ...editing, notes: e.target.value })} />
        <div className="flex gap-2"><Button type="submit" disabled={busy}><T>Save changes</T></Button>
          <Button type="button" variant="outline" disabled={busy} onClick={() => { setEditing(null); setError(""); }}><T>Cancel</T></Button></div>
      </form> : deleting ? <div className="space-y-3">
        <p><T>Delete this income?</T> {deleting.source} · {formatCurrency(deleting.amount)}</p>
        <div className="flex gap-2"><Button variant="destructive" disabled={busy} onClick={() => void submit("DELETE")}><T>Delete</T></Button>
          <Button variant="outline" disabled={busy} onClick={() => { setDeleting(null); setError(""); }}><T>Cancel</T></Button></div>
      </div> : <div className="space-y-2">
        {!loading && !items.length && <p className="text-sm text-muted-foreground"><T>No income recorded.</T></p>}
        {items.map(item => <div key={item._id} className="flex items-center gap-2 rounded-xl border border-line p-3">
          <div className="min-w-0 flex-1"><p className="font-semibold">{item.source}</p>
            <p className="text-sm text-muted-foreground">{item.date.slice(0, 10)} · {formatCurrency(item.amount)}</p></div>
          <Button size="icon" variant="ghost" aria-label={tr("Edit") + " " + item.source} onClick={() => { setEditing(item); setError(""); }}><Pencil className="size-4" /></Button>
          <Button size="icon" variant="ghost" aria-label={tr("Delete") + " " + item.source} onClick={() => { setDeleting(item); setError(""); }}><Trash2 className="size-4" /></Button>
        </div>)}
      </div>}
    </DialogContent>
  </Dialog>;
}
