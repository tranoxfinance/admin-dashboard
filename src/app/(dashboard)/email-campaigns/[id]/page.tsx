import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { AdminApiError, adminApi } from "@/lib/admin-api";
import { getSession } from "@/lib/admin-session";
import { getDict } from "@/lib/i18n/server";
import { EMPTY_VALUE, formatDate } from "@/lib/format";
import type { EmailCampaignDetail, EmailCampaignLocale } from "@/lib/types";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CampaignStatusBadge } from "../campaign-status-badge";
import { CancelCampaignButton } from "./cancel-campaign-button";
import { SendNowButton } from "./send-now-button";

const LOCALES: EmailCampaignLocale[] = ["en", "fr"];
const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function EmailCampaignPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!UUID_PATTERN.test(id)) {
    notFound();
  }
  const session = await getSession();
  const role = session?.role;
  if (!role || role === "support" || role === "hr") {
    redirect("/");
  }
  const canSend = role === "super_admin" || role === "admin";
  const dict = await getDict();
  const t = dict.emailCampaigns;

  let detail: EmailCampaignDetail;
  try {
    detail = await adminApi<EmailCampaignDetail>(
      `/admin/email-campaigns/${id}`,
    );
  } catch (error) {
    if (error instanceof AdminApiError && error.status === 404) {
      notFound();
    }
    throw error;
  }
  const { campaign, previews } = detail;
  const date = (value: string | null) =>
    value ? formatDate(value, dict.common.dateLocale) : EMPTY_VALUE;
  const audience = [
    ...campaign.locales.map((locale) =>
      locale === "fr" ? t.languageFr : t.languageEn,
    ),
    campaign.audienceCountry === "NG"
      ? t.countryNg
      : campaign.audienceCountry === "CI"
        ? t.countryCi
        : t.countryAll,
  ].join(", ");
  const stats: { label: string; value: string }[] = [
    { label: t.statAudience, value: audience },
    {
      label: t.statRecipients,
      value: campaign.recipientCount.toLocaleString(dict.common.dateLocale),
    },
    {
      label: t.statDelivered,
      value: campaign.sentCount.toLocaleString(dict.common.dateLocale),
    },
    {
      label: t.statFailed,
      value: campaign.failedCount.toLocaleString(dict.common.dateLocale),
    },
    { label: t.statCreated, value: date(campaign.createdAt) },
    ...(campaign.scheduledAt
      ? [{ label: t.statScheduled, value: date(campaign.scheduledAt) }]
      : []),
    ...(campaign.cancelledAt
      ? [{ label: t.statCancelled, value: date(campaign.cancelledAt) }]
      : []),
    ...(campaign.completedAt
      ? [{ label: t.statCompleted, value: date(campaign.completedAt) }]
      : []),
  ];
  const firstLocale = LOCALES.find((locale) => previews[locale]) ?? LOCALES[0];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <Button
          variant="ghost"
          size="sm"
          className="w-fit -ml-2 text-muted-foreground"
          nativeButton={false}
          render={<Link href="/email-campaigns?tab=history" />}
        >
          <ArrowLeft className="size-3.5" />
          {t.backToList}
        </Button>
        <PageHeader
          title={campaign.subject}
          description={
            <CampaignStatusBadge dict={dict} status={campaign.status} />
          }
          actions={
            canSend && campaign.status === "scheduled" ? (
              <div className="flex flex-wrap gap-2">
                <Button
                  variant="outline"
                  nativeButton={false}
                  render={
                    <Link href={`/email-campaigns/${campaign.id}/edit`} />
                  }
                >
                  {t.editCampaign}
                </Button>
                <SendNowButton
                  campaignId={campaign.id}
                  recipients={campaign.recipientCount.toLocaleString(
                    dict.common.dateLocale,
                  )}
                />
                <CancelCampaignButton campaignId={campaign.id} />
              </div>
            ) : null
          }
        />
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <Card className="xl:self-start">
          <CardHeader>
            <CardTitle>{t.detailStats}</CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="flex flex-col divide-y">
              {stats.map((stat) => (
                <div
                  key={stat.label}
                  className="flex items-center justify-between gap-4 py-2.5 text-sm"
                >
                  <dt className="text-muted-foreground">{stat.label}</dt>
                  <dd className="text-right font-medium tabular-nums">
                    {stat.value}
                  </dd>
                </div>
              ))}
            </dl>
          </CardContent>
        </Card>

        <Card className="min-w-0 xl:col-span-2">
          <CardHeader>
            <CardTitle>{t.previewTitle}</CardTitle>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue={firstLocale}>
              <TabsList>
                {LOCALES.map((locale) => (
                  <TabsTrigger key={locale} value={locale}>
                    {locale === "en" ? t.versionEn : t.versionFr}
                  </TabsTrigger>
                ))}
              </TabsList>
              {LOCALES.map((locale) => (
                <TabsContent key={locale} value={locale}>
                  {previews[locale] ? (
                    <iframe
                      title={`${t.previewTitle} ${locale}`}
                      srcDoc={previews[locale]}
                      sandbox=""
                      className="h-[75vh] w-full rounded-lg border bg-background"
                    />
                  ) : (
                    <p className="text-sm text-muted-foreground">
                      {t.noVersion}
                    </p>
                  )}
                </TabsContent>
              ))}
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
