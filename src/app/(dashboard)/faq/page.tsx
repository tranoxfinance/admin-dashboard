import { redirect } from "next/navigation";
import { adminApi } from "@/lib/admin-api";
import { getSession } from "@/lib/admin-session";
import { getDict } from "@/lib/i18n/server";
import Link from "next/link";
import type { FaqLocale, FaqRow } from "@/lib/types";
import { Segmented, segmentClassName } from "@/components/segmented";
import { hrefWith } from "@/lib/pagination";
import { FaqsTable } from "./faq-table";
import { FaqDialog } from "./faq-dialog";
import { PageHeader } from "@/components/page-header";

const LANGUAGES: (FaqLocale | "all")[] = ["all", "en", "fr"];

export default async function FaqPage({
  searchParams,
}: {
  searchParams: Promise<{ lang?: string }>;
}) {
  const session = await getSession();
  const role = session?.role;
  if (!role || !["super_admin", "admin", "viewer", "support"].includes(role)) {
    redirect("/");
  }
  const canManage =
    role === "super_admin" || role === "admin" || role === "support";
  const dict = await getDict();
  const faqs = await adminApi<FaqRow[]>("/admin/faqs");
  const publishedCount = faqs.filter((faq) => faq.isPublished).length;
  const requested = (await searchParams).lang;
  const language = LANGUAGES.find((value) => value === requested) ?? "all";
  const shown =
    language === "all" ? faqs : faqs.filter((faq) => faq.locale === language);
  const languageLabel = {
    all: dict.faq.allLanguages,
    en: dict.faq.languageEn,
    fr: dict.faq.languageFr,
  };

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={dict.faq.title}
        description={dict.faq.subtitle(faqs.length, publishedCount)}
        actions={<>{canManage ? <FaqDialog /> : null}</>}
      />

      <Segmented>
        {LANGUAGES.map((value) => (
          <Link
            key={value}
            href={hrefWith("/faq", {}, { lang: value })}
            className={segmentClassName(language === value)}
          >
            {languageLabel[value]}
          </Link>
        ))}
      </Segmented>

      <FaqsTable data={shown} canManage={canManage} />
    </div>
  );
}
