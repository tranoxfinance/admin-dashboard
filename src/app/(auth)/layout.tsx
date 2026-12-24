import Image from "next/image";
import { getDict } from "@/lib/i18n/server";
import { AtlasGlobe } from "@/components/atlas-globe";

export default async function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const dict = await getDict();
  return (
    <div className="flex min-h-screen">
      <aside className="relative hidden flex-1 flex-col justify-between overflow-hidden bg-navy-deep p-10 text-white lg:flex">
        <AtlasGlobe className="atlas-enter pointer-events-none absolute inset-0 size-full" />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-navy-deep via-navy-deep/70 to-transparent"
        />
        <Image
          src="/tranox-logo.svg"
          alt="Tranox"
          width={112}
          height={28}
          className="relative h-7 w-auto self-start brightness-0 invert"
          priority
        />
        <div className="relative flex max-w-sm flex-col gap-6">
          <div>
            <p className="font-mono text-2xs font-medium tracking-widest text-brand-bright uppercase">
              {dict.auth.consoleEyebrow}
            </p>
            <h2 className="mt-3 font-heading text-3xl leading-tight font-semibold">
              {dict.auth.consoleTitle}
            </h2>
            <p className="mt-3 text-sm text-white/70">
              {dict.auth.consoleDescription}
            </p>
          </div>
          <p className="text-xs text-white/50">
            {dict.auth.consoleFooter(new Date().getFullYear())}
          </p>
        </div>
      </aside>
      <main className="flex flex-1 items-center justify-center bg-background px-4 py-12">
        {children}
      </main>
    </div>
  );
}
