"use client";

import { T, useLocale } from "@/components/locale-provider";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { signIn } from "next-auth/react";
import { startGoogleSignIn } from "@/lib/google-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AuthShell } from "@/components/layout/AuthShell";
import { toast } from "@/lib/i18n/notifications";

const loginSchema = z.object({
  email: z.string().email("Enter a valid email address."),
  password: z.string().min(1, "Enter your password."),
});

type LoginFormValues = z.infer<typeof loginSchema>;
const fieldClass = "h-12 rounded-xl border-line bg-paper px-4 text-ink shadow-none placeholder:text-ink/40 focus-visible:ring-evergreen dark:border-[#34483E] dark:bg-[#202D27] dark:text-[#F1F5EF] dark:placeholder:text-[#90A196] dark:focus-visible:ring-[#A8C96D]";

export default function LoginForm() {
  const { t: tr } = useLocale();
  const router = useRouter();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  async function onSubmit(values: LoginFormValues) {
    const result = await signIn("credentials", {
      redirect: false,
      email: values.email,
      password: values.password,
      callbackUrl: "/dashboard",
    });

    if (result?.error) {
      toast.error("Sign-in failed. Check your email and password, then try again.");
      return;
    }

    router.push("/dashboard");
  }

  return (
    <AuthShell
      eyebrow={tr("Welcome back")}
      title={tr("Sign in to your plan.")}
      description={tr("Pick up where you left off and keep your planned and recorded money in view.")}
      footer={<><T>New to Flowlary? </T><Link href="/register" className="font-semibold text-evergreen underline-offset-4 hover:underline dark:text-[#C7DE78]"><T>Create an account</T></Link></>}
    >
      <div className="space-y-5">
        <Button
          type="button"
          onClick={() => void startGoogleSignIn("/dashboard").catch(() => toast.error("Could not start Google sign-in. Please try again."))}
          variant="outline"
          className="h-12 w-full rounded-xl border-line bg-white text-ink shadow-none hover:bg-paper focus-visible:ring-evergreen dark:border-[#34483E] dark:bg-[#202D27] dark:text-[#F1F5EF] dark:hover:bg-[#293931] dark:focus-visible:ring-[#A8C96D]"
        >
          <svg aria-hidden="true" className="me-2 size-5" viewBox="0 0 24 24">
            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
            <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
            <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05" />
            <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
          </svg><T>
          Continue with Google
        </T></Button>

        <div className="flex items-center gap-3 text-xs text-ink/45 dark:text-[#87978C]">
          <span className="h-px flex-1 bg-line dark:bg-[#34483E]" /><T>
          Or continue with email
          </T><span className="h-px flex-1 bg-line dark:bg-[#34483E]" />
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4">
          <div className="grid gap-2">
            <Label htmlFor="email" className="text-sm font-medium text-ink dark:text-[#DDE7DE]"><T>Email address</T></Label>
            <Input id="email" type="email" autoComplete="email" spellCheck={false} aria-invalid={!!errors.email} aria-describedby={errors.email ? "login-email-error" : undefined} className={fieldClass} {...register("email")} />
            {errors.email ? <p id="login-email-error" role="alert" className="text-sm text-red-700 dark:text-red-300"><T>{errors.email.message}</T></p> : null}
          </div>
          <div className="grid gap-2">
            <Label htmlFor="password" className="text-sm font-medium text-ink dark:text-[#DDE7DE]"><T>Password</T></Label>
            <Input id="password" type="password" autoComplete="current-password" aria-invalid={!!errors.password} aria-describedby={errors.password ? "login-password-error" : undefined} className={fieldClass} {...register("password")} />
            {errors.password ? <p id="login-password-error" role="alert" className="text-sm text-red-700 dark:text-red-300"><T>{errors.password.message}</T></p> : null}
          </div>
          <Button type="submit" disabled={isSubmitting} className="mt-2 h-12 w-full rounded-xl bg-evergreen text-white hover:bg-ink focus-visible:ring-evergreen dark:bg-[#A8C96D] dark:text-[#142018] dark:hover:bg-[#BDD980] dark:focus-visible:ring-[#A8C96D]">
            <T>{isSubmitting ? "Signing in…" : "Sign in"}</T>
          </Button>
        </form>
      </div>
    </AuthShell>
  );
}
