"use client";

import { T, useLocale } from "@/components/locale-provider";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { startGoogleSignIn } from "@/lib/google-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AuthShell } from "@/components/layout/AuthShell";
import { toast } from "@/lib/i18n/notifications";

const registerSchema = z.object({
  name: z.string().min(1, "Enter your name."),
  email: z.string().email("Enter a valid email address."),
  password: z.string().min(8, "Use at least 8 characters."),
  confirmPassword: z.string().min(1, "Confirm your password."),
}).refine((data) => data.password === data.confirmPassword, {
  path: ["confirmPassword"],
  message: "Passwords must match.",
});

type RegisterFormValues = z.infer<typeof registerSchema>;
const fieldClass = "h-12 rounded-xl border-line bg-paper px-4 text-ink shadow-none placeholder:text-ink/40 focus-visible:ring-evergreen dark:border-[#34483E] dark:bg-[#202D27] dark:text-[#F1F5EF] dark:placeholder:text-[#90A196] dark:focus-visible:ring-[#A8C96D]";

export default function RegisterForm() {
  const { t: tr } = useLocale();
  const router = useRouter();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: "", email: "", password: "", confirmPassword: "" },
  });

  async function onSubmit(values: RegisterFormValues) {
    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: values.name, email: values.email, password: values.password }),
      });
      const result = await response.json();
      if (!response.ok) {
        toast.error(result?.error || "Registration failed. Please try again.");
        return;
      }
      toast.success("Account created. You can sign in now.");
      router.push("/login");
    } catch {
      toast.error("Unable to register. Please try again.");
    }
  }

  return (
    <AuthShell
      eyebrow={tr("A calmer way to plan")}
      title={tr("Make a plan that stays yours.")}
      description={tr("Set up your account to plan upcoming money and record changes when you choose.")}
      footer={<><T>Already have an account? </T><Link href="/login" className="font-semibold text-evergreen underline-offset-4 hover:underline dark:text-[#C7DE78]"><T>Sign in</T></Link></>}
    >
      <div className="space-y-5">
        <Button type="button" onClick={() => void startGoogleSignIn("/dashboard").catch(() => toast.error("Could not start Google sign-in. Please try again."))} variant="outline" className="h-12 w-full rounded-xl border-line bg-white text-ink shadow-none hover:bg-paper focus-visible:ring-evergreen dark:border-[#34483E] dark:bg-[#202D27] dark:text-[#F1F5EF] dark:hover:bg-[#293931] dark:focus-visible:ring-[#A8C96D]">
          <svg aria-hidden="true" className="me-2 size-5" viewBox="0 0 24 24">
            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
            <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
            <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05" />
            <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
          </svg><T>
          Continue with Google
        </T></Button>
        <div className="flex items-center gap-3 text-xs text-ink/45 dark:text-[#87978C]"><span className="h-px flex-1 bg-line dark:bg-[#34483E]" /><T>Or create with email</T><span className="h-px flex-1 bg-line dark:bg-[#34483E]" /></div>
        <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4">
          {([
            ["name", "Full name", "text", "name"],
            ["email", "Email address", "email", "email"],
            ["password", "Password", "password", "new-password"],
            ["confirmPassword", "Confirm password", "password", "new-password"],
          ] as const).map(([name, label, type, autoComplete]) => {
            const error = errors[name];
            const errorId = `register-${name}-error`;
            return <div key={name} className="grid gap-2">
              <Label htmlFor={name} className="text-sm font-medium text-ink dark:text-[#DDE7DE]"><T>{label}</T></Label>
              <Input id={name} type={type} autoComplete={autoComplete} aria-invalid={!!error} aria-describedby={error ? errorId : undefined} className={fieldClass} {...register(name)} />
              {error ? <p id={errorId} role="alert" className="text-sm text-red-700 dark:text-red-300">{error.message}</p> : null}
            </div>;
          })}
          <p className="text-xs leading-5 text-ink/55 dark:text-[#9BAAA0]"><T>Use at least 8 characters for your password.</T></p>
          <Button type="submit" disabled={isSubmitting} className="mt-1 h-12 w-full rounded-xl bg-evergreen text-white hover:bg-ink focus-visible:ring-evergreen dark:bg-[#A8C96D] dark:text-[#142018] dark:hover:bg-[#BDD980] dark:focus-visible:ring-[#A8C96D]">
            <T>{isSubmitting ? "Creating account…" : "Create account"}</T>
          </Button>
        </form>
      </div>
    </AuthShell>
  );
}
