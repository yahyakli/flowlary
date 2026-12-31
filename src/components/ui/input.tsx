import * as React from "react"

import { groupAmountInput } from "@/lib/utils/amount"
import { cn } from "@/lib/utils"

function Input({ className, type, step, onChange, onFocus, ref, ...props }: React.ComponentProps<"input">) {
  const grouped = type === "number" && step === "0.01" && [
    "amount", "initialBalance", "totalAmount", "remainingAmount", "monthlyPayment",
    "targetAmount", "currentSaved", "monthlyContribution",
  ].includes(props.name ?? "");
  const inputRef = React.useRef<HTMLInputElement>(null);
  React.useImperativeHandle(ref, () => inputRef.current!);
  const lastValid = React.useRef("");
  function formatField(input: HTMLInputElement) {
    const previous = input.value;
    const cursor = input.selectionStart ?? previous.length;
    const digitsBefore = previous.slice(0, cursor).replace(/[^\d.]/g, "").length;
    const formatted = groupAmountInput(previous);
    if (formatted === null) return false;
    input.value = formatted;
    let position = 0;
    let count = 0;
    while (position < formatted.length && count < digitsBefore) {
      if (formatted[position] !== ",") count++;
      position++;
    }
    input.setSelectionRange(position, position);
    return true;
  }
  React.useLayoutEffect(() => {
    const input = inputRef.current;
    if (grouped && input && document.activeElement !== input) {
      const formatted = groupAmountInput(input.value);
      if (formatted !== null) { input.value = formatted; lastValid.current = formatted; }
    }
  });
  return (
    <input
      ref={inputRef}
      type={grouped ? "text" : type}
      step={grouped ? undefined : step}
      inputMode={grouped ? "decimal" : props.inputMode}
      onFocus={(event) => {
        if (grouped && formatField(event.currentTarget)) lastValid.current = event.currentTarget.value;
        onFocus?.(event);
      }}
      onChange={(event) => {
        if (grouped) {
          if (!formatField(event.currentTarget)) { event.currentTarget.value = lastValid.current; return; }
          lastValid.current = event.currentTarget.value;
        }
        onChange?.(event);
      }}
      data-slot="input"
      className={cn(
        "h-9 w-full min-w-0 rounded-md border border-input bg-transparent px-2.5 py-1 text-base shadow-xs transition-[color,box-shadow] outline-none file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 md:text-sm dark:bg-input/30 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40",
        className
      )}
      {...props}
    />
  )
}

export { Input }
