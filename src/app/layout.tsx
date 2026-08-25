import type { Metadata } from "next";
import { Inter } from "next/font/google";
import Link from "next/link";

import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Kwik n Klean — House, Business & Post Construction Cleaning",
  description:
    "Book house, business, move out and post construction cleaning with Kwik n Klean. Instant online quote, secure payment and honest reviews.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className={`${inter.className} min-h-screen flex flex-col`}>
        <header className="border-b border-slate-200">
          <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-4">
            <Link href="/" className="text-xl font-bold tracking-tight text-teal-700">
              Kwik n Klean
            </Link>
            <nav className="flex items-center gap-5 text-sm font-medium">
              <Link href="/#services" className="hover:text-teal-700">
                Services
              </Link>
              <Link href="/reviews" className="hover:text-teal-700">
                Reviews
              </Link>
              <Link
                href="/book"
                className="rounded-full bg-teal-600 px-4 py-2 text-white hover:bg-teal-700"
              >
                Book now
              </Link>
            </nav>
          </div>
        </header>
        <main className="flex-1">{children}</main>
        <footer className="border-t border-slate-200 bg-slate-50">
          <div className="mx-auto max-w-5xl px-4 py-8 text-sm text-slate-600">
            <p className="font-semibold text-slate-800">Kwik n Klean</p>
            <p>Houses, businesses and post construction clean up.</p>
            <p className="mt-2">
              Questions? Email{" "}
              <a className="text-teal-700 underline" href="mailto:hello@kwiknklean.com">
                hello@kwiknklean.com
              </a>
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
