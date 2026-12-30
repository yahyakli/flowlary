import Image from "next/image";
import Link from "next/link";

const footerLinks = [
  { href: "/", label: "Home" },
  { href: "/expenses", label: "Expenses" },
  { href: "/goals", label: "Goals" },
  { href: "/debts", label: "Debts" },
  { href: "/settings", label: "Settings" },
];

export function Footer() {
  return (
    <footer className="border-t border-line bg-[#ECEDE5] text-ink dark:border-[#304239] dark:bg-[#18231F] dark:text-[#E8EFE8]">
      <div className="mx-auto grid max-w-[1600px] gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.4fr_0.7fr_1fr] lg:px-8 lg:py-14">
        <div className="max-w-md">
          <Link href="/" className="inline-flex items-center gap-3 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-evergreen focus-visible:ring-offset-4 dark:focus-visible:ring-[#A8C96D] dark:focus-visible:ring-offset-[#18231F]">
            <Image src="/flowlary-mark.png" alt="" width={40} height={40} />
            <span className="font-display text-2xl font-semibold tracking-tight text-ink dark:text-[#F1F5EF]">Flowlary</span>
          </Link>
          <p className="mt-4 max-w-sm text-sm leading-6 text-ink/65 dark:text-[#AEBBB1]">
            Plan what you expect. Record what happens. Keep every money decision in your hands.
          </p>
        </div>

        <nav aria-label="Footer navigation" className="grid content-start gap-3">
          <h2 className="font-sans text-xs font-bold uppercase tracking-[0.16em] text-ink/55 dark:text-[#9BAAA0]">Explore</h2>
          {footerLinks.map((item) => (
            <Link key={item.href} href={item.href} className="w-fit text-sm text-ink/75 transition-colors hover:text-evergreen hover:underline hover:underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-evergreen dark:text-[#C2CEC4] dark:hover:text-[#C7DE78] dark:focus-visible:ring-[#A8C96D]">
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="grid content-start gap-3">
          <h2 className="font-sans text-xs font-bold uppercase tracking-[0.16em] text-ink/55 dark:text-[#9BAAA0]">Need a hand?</h2>
          <p className="max-w-xs text-sm leading-6 text-ink/70 dark:text-[#AEBBB1]">
            Questions or feedback? <a href="mailto:akli.yahya05@gmail.com" className="font-semibold text-evergreen underline-offset-4 hover:underline dark:text-[#C7DE78]">Email the Flowlary team</a>.
          </p>
        </div>
      </div>

      <div className="border-t border-line/80 dark:border-[#304239]">
        <div className="mx-auto flex max-w-[1600px] flex-col gap-2 px-4 py-4 text-xs text-ink/55 dark:text-[#93A198] sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p>© {new Date().getFullYear()} Flowlary</p>
          <p>Made with care by <a href="https://akliyahya.vercel.app" target="_blank" rel="noopener noreferrer" className="font-semibold text-ink/75 underline-offset-4 hover:text-evergreen hover:underline dark:text-[#C2CEC4] dark:hover:text-[#C7DE78]">Akli Yahya</a></p>
        </div>
      </div>
    </footer>
  );
}
