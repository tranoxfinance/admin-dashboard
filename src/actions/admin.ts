"use server";

import { paginationQuery } from "@/lib/pagination";
import { revalidatePath } from "next/cache";
import { adminApi, adminApiForm, AdminApiError } from "@/lib/admin-api";
import type {
  ActivityItem,
  AdminAlert,
  AdminAlertCategory,
  AdminAlertSeverity,
  AdminAccountRow,
  AdminNotificationChannel,
  AdminNotificationRow,
  AppConfigRow,
  AppPlatform,
  EddSubmissionRow,
  EmailCampaignAudience,
  EmailCampaignCountry,
  EmailCampaignImageUpload,
  EmailCampaignLocale,
  EmailCampaignRow,
  EmailCampaignVersion,
  EmailCampaignVersions,
  ArticleCategory,
  ArticleRow,
  ArticleStatus,
  FaqLocale,
  FaqRow,
  JobApplicationRow,
  JobEmploymentType,
  JobOpeningRow,
  JobStatus,
  KoraApiLog,
  KycDocumentRow,
  Paginated,
  ReferralSettings,
  ServiceName,
  ServiceStatusLevel,
  ServiceStatusRow,
  SupportMessage,
  SupportTicketCategory,
} from "@/lib/types";

export interface MutationResult {
  ok: boolean;
  error?: string;
}

function describeError(error: unknown): string {
  if (error instanceof AdminApiError) {
    return error.errorCode;
  }
  return "NETWORK_ERROR";
}

export async function setUserActiveAction(
  userId: string,
  isActive: boolean,
): Promise<MutationResult> {
  try {
    await adminApi(`/admin/users/${userId}/status`, {
      method: "PATCH",
      body: JSON.stringify({ isActive }),
    });
  } catch (error) {
    return { ok: false, error: describeError(error) };
  }
  revalidatePath("/users");
  revalidatePath(`/users/${userId}`);
  return { ok: true };
}

export async function revokeDeviceAction(
  userId: string,
  deviceId: string,
): Promise<MutationResult> {
  try {
    await adminApi(`/admin/users/${userId}/devices/${deviceId}`, {
      method: "DELETE",
    });
  } catch (error) {
    return { ok: false, error: describeError(error) };
  }
  revalidatePath("/users");
  revalidatePath(`/users/${userId}`);
  return { ok: true };
}

export async function reverseTransactionAction(
  transactionId: string,
): Promise<MutationResult> {
  try {
    await adminApi(`/admin/transactions/${transactionId}/reverse`, {
      method: "POST",
    });
  } catch (error) {
    return { ok: false, error: describeError(error) };
  }
  revalidatePath("/transactions");
  return { ok: true };
}

export async function releaseHoldAction(
  transactionId: string,
): Promise<MutationResult> {
  try {
    await adminApi(`/admin/transactions/${transactionId}/release-hold`, {
      method: "POST",
    });
  } catch (error) {
    return { ok: false, error: describeError(error) };
  }
  revalidatePath("/transactions");
  return { ok: true };
}

export async function rejectHoldAction(
  transactionId: string,
  reason: string,
): Promise<MutationResult> {
  try {
    await adminApi(`/admin/transactions/${transactionId}/reject-hold`, {
      method: "POST",
      body: JSON.stringify({ reason }),
    });
  } catch (error) {
    return { ok: false, error: describeError(error) };
  }
  revalidatePath("/transactions");
  return { ok: true };
}

export async function reviewFlagAction(
  flagId: string,
  status: "reviewed" | "dismissed",
): Promise<MutationResult> {
  try {
    await adminApi(`/admin/aml-flags/${flagId}`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
  } catch (error) {
    return { ok: false, error: describeError(error) };
  }
  revalidatePath("/aml-flags");
  return { ok: true };
}

export async function createRestrictionAction(
  userId: string,
  payload: {
    level: "restricted" | "suspended";
    reason: "fraud_suspicion" | "compliance_review" | "other";
    note?: string;
  },
): Promise<MutationResult> {
  try {
    await adminApi(`/admin/users/${userId}/restrictions`, {
      method: "POST",
      body: JSON.stringify(payload),
    });
  } catch (error) {
    return { ok: false, error: describeError(error) };
  }
  revalidatePath("/users");
  revalidatePath(`/users/${userId}`);
  revalidatePath("/restrictions");
  revalidatePath("/aml-flags");
  return { ok: true };
}

export async function liftRestrictionAction(
  restrictionId: string,
): Promise<MutationResult> {
  try {
    await adminApi(`/admin/restrictions/${restrictionId}/lift`, {
      method: "PATCH",
    });
  } catch (error) {
    return { ok: false, error: describeError(error) };
  }
  revalidatePath("/users");
  revalidatePath("/restrictions");
  revalidatePath("/aml-flags");
  return { ok: true };
}

export interface KycDocumentsResult extends MutationResult {
  documents?: KycDocumentRow[];
}

export async function getUserKycDocumentsAction(
  userId: string,
): Promise<KycDocumentsResult> {
  try {
    const documents = await adminApi<KycDocumentRow[]>(
      `/admin/kyc/users/${userId}`,
    );
    return { ok: true, documents };
  } catch (error) {
    return { ok: false, error: describeError(error) };
  }
}

export async function cancelKycDocumentAction(
  documentId: string,
  reason?: string,
): Promise<MutationResult> {
  try {
    await adminApi(`/admin/kyc/documents/${documentId}/cancel`, {
      method: "POST",
      body: JSON.stringify({ reason }),
    });
  } catch (error) {
    return { ok: false, error: describeError(error) };
  }
  revalidatePath("/users");
  return { ok: true };
}

export interface UserTransactionsResult extends MutationResult {
  data?: Paginated<ActivityItem>;
}

export async function getUserTransactionsAction(
  userId: string,
  filters: {
    type?: string;
    status?: string;
    dateFrom?: string;
    dateTo?: string;
    page?: number;
  },
): Promise<UserTransactionsResult> {
  const query = paginationQuery(filters.page ?? 1);
  query.set("userId", userId);
  if (filters.type) query.set("type", filters.type);
  if (filters.status) query.set("status", filters.status);
  if (filters.dateFrom) query.set("dateFrom", filters.dateFrom);
  if (filters.dateTo) query.set("dateTo", filters.dateTo);
  try {
    const data = await adminApi<Paginated<ActivityItem>>(
      `/admin/transactions?${query.toString()}`,
    );
    return { ok: true, data };
  } catch (error) {
    return { ok: false, error: describeError(error) };
  }
}

export interface KoraLogsResult extends MutationResult {
  data?: KoraApiLog[];
}

export async function getKoraLogsAction(
  kind: ActivityItem["type"],
  id: string,
): Promise<KoraLogsResult> {
  try {
    const data = await adminApi<KoraApiLog[]>(
      `/admin/kora-logs/activity/${kind}/${encodeURIComponent(id)}`,
    );
    return { ok: true, data };
  } catch (error) {
    return { ok: false, error: describeError(error) };
  }
}

export async function escalateRestrictionAction(
  restrictionId: string,
): Promise<MutationResult> {
  try {
    await adminApi(`/admin/restrictions/${restrictionId}/escalate`, {
      method: "PATCH",
    });
  } catch (error) {
    return { ok: false, error: describeError(error) };
  }
  revalidatePath("/users");
  revalidatePath("/restrictions");
  revalidatePath("/aml-flags");
  return { ok: true };
}

export async function reviewAppealAction(
  appealId: string,
  decision: "approved" | "rejected",
): Promise<MutationResult> {
  try {
    await adminApi(`/admin/appeals/${appealId}`, {
      method: "PATCH",
      body: JSON.stringify({ decision }),
    });
  } catch (error) {
    return { ok: false, error: describeError(error) };
  }
  revalidatePath("/users");
  revalidatePath("/restrictions");
  revalidatePath("/aml-flags");
  return { ok: true };
}

export async function createAdminAction(payload: {
  email: string;
  password: string;
  role: AdminAccountRow["role"];
}): Promise<MutationResult> {
  try {
    await adminApi("/admin/admins", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  } catch (error) {
    return { ok: false, error: describeError(error) };
  }
  revalidatePath("/admins");
  return { ok: true };
}

export async function updateAdminAction(
  adminId: string,
  changes: { role?: AdminAccountRow["role"]; isActive?: boolean },
): Promise<MutationResult> {
  try {
    await adminApi(`/admin/admins/${adminId}`, {
      method: "PATCH",
      body: JSON.stringify(changes),
    });
  } catch (error) {
    return { ok: false, error: describeError(error) };
  }
  revalidatePath("/admins");
  return { ok: true };
}

export interface TranslateResult extends MutationResult {
  translations?: string[];
}

export async function translateTextsAction(
  texts: string[],
  targetLang: "en" | "fr",
): Promise<TranslateResult> {
  try {
    const result = await adminApi<{ translations: string[] }>(
      "/admin/support/translate",
      { method: "POST", body: JSON.stringify({ texts, targetLang }) },
    );
    return { ok: true, translations: result.translations };
  } catch (error) {
    return { ok: false, error: describeError(error) };
  }
}

export interface SupportSocketTicketResult extends MutationResult {
  ticket?: string;
}

export async function getSupportSocketTicketAction(): Promise<SupportSocketTicketResult> {
  try {
    const result = await adminApi<{ ticket: string }>(
      "/admin/support/socket-ticket",
      { method: "POST" },
    );
    return { ok: true, ticket: result.ticket };
  } catch (error) {
    return { ok: false, error: describeError(error) };
  }
}

export interface SendSupportReplyResult extends MutationResult {
  message?: SupportMessage;
}

export async function sendSupportReplyAction(
  conversationId: string,
  message: string,
): Promise<SendSupportReplyResult> {
  try {
    const created = await adminApi<SupportMessage>(
      `/admin/support/conversations/${conversationId}/messages`,
      { method: "POST", body: JSON.stringify({ message }) },
    );
    revalidatePath("/support");
    revalidatePath(`/support/${conversationId}`);
    return { ok: true, message: created };
  } catch (error) {
    return { ok: false, error: describeError(error) };
  }
}

export async function assignSupportConversationAction(
  conversationId: string,
): Promise<MutationResult> {
  try {
    await adminApi(`/admin/support/conversations/${conversationId}/assign`, {
      method: "POST",
    });
  } catch (error) {
    return { ok: false, error: describeError(error) };
  }
  revalidatePath("/support");
  revalidatePath(`/support/${conversationId}`);
  return { ok: true };
}

export async function resolveSupportConversationAction(
  conversationId: string,
): Promise<MutationResult> {
  try {
    await adminApi(`/admin/support/conversations/${conversationId}/resolve`, {
      method: "POST",
    });
  } catch (error) {
    return { ok: false, error: describeError(error) };
  }
  revalidatePath("/support");
  revalidatePath(`/support/${conversationId}`);
  return { ok: true };
}

export interface SendNotificationResult extends MutationResult {
  notification?: AdminNotificationRow;
}

export async function sendUserNotificationAction(
  userId: string,
  payload: {
    title: string;
    body: string;
    channels: AdminNotificationChannel[];
  },
): Promise<SendNotificationResult> {
  try {
    const notification = await adminApi<AdminNotificationRow>(
      `/admin/notifications/user/${userId}`,
      { method: "POST", body: JSON.stringify(payload) },
    );
    return { ok: true, notification };
  } catch (error) {
    return { ok: false, error: describeError(error) };
  }
}

export async function broadcastNotificationAction(payload: {
  title: string;
  body: string;
  channels: AdminNotificationChannel[];
}): Promise<SendNotificationResult> {
  try {
    const notification = await adminApi<AdminNotificationRow>(
      "/admin/notifications/broadcast",
      { method: "POST", body: JSON.stringify(payload) },
    );
    revalidatePath("/notifications");
    return { ok: true, notification };
  } catch (error) {
    return { ok: false, error: describeError(error) };
  }
}

export interface UpdateAppConfigResult extends MutationResult {
  config?: AppConfigRow;
}

export async function updateAppConfigAction(
  platform: AppPlatform,
  changes: {
    minimumVersion?: string;
    latestVersion?: string;
    maintenanceMode?: boolean;
    maintenanceMessage?: string;
    updateMessage?: string;
  },
): Promise<UpdateAppConfigResult> {
  try {
    const config = await adminApi<AppConfigRow>(
      `/admin/app-config/${platform}`,
      { method: "PUT", body: JSON.stringify(changes) },
    );
    revalidatePath("/app-config");
    return { ok: true, config };
  } catch (error) {
    return { ok: false, error: describeError(error) };
  }
}

export interface UpdateServiceStatusResult extends MutationResult {
  status?: ServiceStatusRow;
}

export async function updateServiceStatusAction(
  service: ServiceName,
  changes: { status: ServiceStatusLevel; message?: string },
): Promise<UpdateServiceStatusResult> {
  try {
    const status = await adminApi<ServiceStatusRow>(
      `/admin/service-status/${service}`,
      { method: "PUT", body: JSON.stringify(changes) },
    );
    revalidatePath("/app-config");
    return { ok: true, status };
  } catch (error) {
    return { ok: false, error: describeError(error) };
  }
}

export async function closeSupportConversationAction(
  conversationId: string,
): Promise<MutationResult> {
  try {
    await adminApi(`/admin/support/conversations/${conversationId}/close`, {
      method: "POST",
    });
  } catch (error) {
    return { ok: false, error: describeError(error) };
  }
  revalidatePath("/support");
  revalidatePath(`/support/${conversationId}`);
  return { ok: true };
}

export interface JobMutationResult extends MutationResult {
  job?: JobOpeningRow;
}

export async function createJobAction(payload: {
  title: string;
  department: string;
  location: string;
  employmentType: JobEmploymentType;
  description: string;
  requirements: string;
  closesAt?: string;
}): Promise<JobMutationResult> {
  try {
    const job = await adminApi<JobOpeningRow>("/admin/careers/jobs", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    revalidatePath("/careers");
    return { ok: true, job };
  } catch (error) {
    return { ok: false, error: describeError(error) };
  }
}

export async function updateJobAction(
  jobId: string,
  changes: {
    title?: string;
    department?: string;
    location?: string;
    employmentType?: JobEmploymentType;
    description?: string;
    requirements?: string;
    status?: JobStatus;
    closesAt?: string | null;
  },
): Promise<JobMutationResult> {
  try {
    const job = await adminApi<JobOpeningRow>(`/admin/careers/jobs/${jobId}`, {
      method: "PATCH",
      body: JSON.stringify(changes),
    });
    revalidatePath("/careers");
    return { ok: true, job };
  } catch (error) {
    return { ok: false, error: describeError(error) };
  }
}

export interface ApplicationDetailResult extends MutationResult {
  application?: JobApplicationRow;
}

export interface EddDetailResult extends MutationResult {
  submission?: EddSubmissionRow;
}

export async function getEddAction(id: string): Promise<EddDetailResult> {
  try {
    const submission = await adminApi<EddSubmissionRow>(`/admin/kyc/edd/${id}`);
    return { ok: true, submission };
  } catch (error) {
    return { ok: false, error: describeError(error) };
  }
}

export async function decideEddAction(
  id: string,
  payload: { decision: "approve" | "reject"; note?: string },
): Promise<MutationResult> {
  try {
    await adminApi(`/admin/kyc/edd/${id}/decision`, {
      method: "POST",
      body: JSON.stringify(payload),
    });
    revalidatePath("/edd");
    return { ok: true };
  } catch (error) {
    return { ok: false, error: describeError(error) };
  }
}

export async function getApplicationAction(
  applicationId: string,
): Promise<ApplicationDetailResult> {
  try {
    const application = await adminApi<JobApplicationRow>(
      `/admin/careers/applications/${applicationId}`,
    );
    return { ok: true, application };
  } catch (error) {
    return { ok: false, error: describeError(error) };
  }
}

export async function decideApplicationAction(
  applicationId: string,
  payload: {
    decision: "interview" | "rejected" | "hired";
    message?: string;
    interviewAt?: string;
    interviewLocation?: string;
  },
): Promise<ApplicationDetailResult> {
  try {
    const application = await adminApi<JobApplicationRow>(
      `/admin/careers/applications/${applicationId}/decision`,
      { method: "POST", body: JSON.stringify(payload) },
    );
    revalidatePath("/careers/applications");
    return { ok: true, application };
  } catch (error) {
    return { ok: false, error: describeError(error) };
  }
}

export interface ArticleMutationResult extends MutationResult {
  article?: ArticleRow;
}

export async function createArticleAction(payload: {
  title: string;
  excerpt?: string;
  body: string;
  category: ArticleCategory;
}): Promise<ArticleMutationResult> {
  try {
    const article = await adminApi<ArticleRow>("/admin/articles", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    revalidatePath("/articles");
    return { ok: true, article };
  } catch (error) {
    return { ok: false, error: describeError(error) };
  }
}

export async function updateArticleAction(
  articleId: string,
  changes: {
    title?: string;
    excerpt?: string;
    body?: string;
    category?: ArticleCategory;
    status?: ArticleStatus;
  },
): Promise<ArticleMutationResult> {
  try {
    const article = await adminApi<ArticleRow>(`/admin/articles/${articleId}`, {
      method: "PATCH",
      body: JSON.stringify(changes),
    });
    revalidatePath("/articles");
    revalidatePath(`/articles/${articleId}`);
    return { ok: true, article };
  } catch (error) {
    return { ok: false, error: describeError(error) };
  }
}

export async function uploadArticleMediaAction(
  articleId: string,
  formData: FormData,
): Promise<ArticleMutationResult> {
  try {
    const article = await adminApiForm<ArticleRow>(
      `/admin/articles/${articleId}/media`,
      "POST",
      formData,
    );
    revalidatePath(`/articles/${articleId}`);
    return { ok: true, article };
  } catch (error) {
    return { ok: false, error: describeError(error) };
  }
}

export async function removeArticleMediaAction(
  articleId: string,
  mediaId: string,
): Promise<ArticleMutationResult> {
  try {
    const article = await adminApi<ArticleRow>(
      `/admin/articles/${articleId}/media/${mediaId}`,
      { method: "DELETE" },
    );
    revalidatePath(`/articles/${articleId}`);
    return { ok: true, article };
  } catch (error) {
    return { ok: false, error: describeError(error) };
  }
}

export interface FaqMutationResult extends MutationResult {
  faq?: FaqRow;
}

export async function createFaqAction(payload: {
  question: string;
  answer: string;
  category?: SupportTicketCategory | null;
  locale?: FaqLocale;
  sortOrder?: number;
  isPublished?: boolean;
}): Promise<FaqMutationResult> {
  try {
    const faq = await adminApi<FaqRow>("/admin/faqs", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    revalidatePath("/faq");
    return { ok: true, faq };
  } catch (error) {
    return { ok: false, error: describeError(error) };
  }
}

export async function updateFaqAction(
  faqId: string,
  changes: {
    question?: string;
    answer?: string;
    category?: SupportTicketCategory | null;
    locale?: FaqLocale;
    sortOrder?: number;
    isPublished?: boolean;
  },
): Promise<FaqMutationResult> {
  try {
    const faq = await adminApi<FaqRow>(`/admin/faqs/${faqId}`, {
      method: "PATCH",
      body: JSON.stringify(changes),
    });
    revalidatePath("/faq");
    return { ok: true, faq };
  } catch (error) {
    return { ok: false, error: describeError(error) };
  }
}

export async function deleteFaqAction(faqId: string): Promise<MutationResult> {
  try {
    await adminApi<void>(`/admin/faqs/${faqId}`, { method: "DELETE" });
    revalidatePath("/faq");
    return { ok: true };
  } catch (error) {
    return { ok: false, error: describeError(error) };
  }
}

export interface EmailCampaignPreviewResult extends MutationResult {
  html?: string;
}

export async function previewEmailCampaignAction(
  locale: EmailCampaignLocale,
  version: EmailCampaignVersion,
): Promise<EmailCampaignPreviewResult> {
  try {
    const { html } = await adminApi<{ html: string }>(
      "/admin/email-campaigns/preview",
      { method: "POST", body: JSON.stringify({ locale, ...version }) },
    );
    return { ok: true, html };
  } catch (error) {
    return { ok: false, error: describeError(error) };
  }
}

export interface EmailCampaignAudienceResult extends MutationResult {
  counts?: EmailCampaignAudience;
}

export async function countEmailCampaignAudienceAction(
  country?: EmailCampaignCountry,
): Promise<EmailCampaignAudienceResult> {
  const query = country
    ? `?${new URLSearchParams({ country }).toString()}`
    : "";
  try {
    const counts = await adminApi<EmailCampaignAudience>(
      `/admin/email-campaigns/audience${query}`,
    );
    return { ok: true, counts };
  } catch (error) {
    return { ok: false, error: describeError(error) };
  }
}

export interface EmailCampaignTestResult extends MutationResult {
  sentTo?: string;
}

export async function sendEmailCampaignTestAction(
  locale: EmailCampaignLocale,
  version: EmailCampaignVersion,
): Promise<EmailCampaignTestResult> {
  try {
    const { sentTo } = await adminApi<{ sentTo: string }>(
      "/admin/email-campaigns/test",
      { method: "POST", body: JSON.stringify({ locale, ...version }) },
    );
    return { ok: true, sentTo };
  } catch (error) {
    return { ok: false, error: describeError(error) };
  }
}

export interface EmailCampaignSendResult extends MutationResult {
  campaign?: EmailCampaignRow;
}

export async function sendEmailCampaignAction(payload: {
  country?: EmailCampaignCountry;
  versions: EmailCampaignVersions;
  scheduledAt?: string;
}): Promise<EmailCampaignSendResult> {
  try {
    const campaign = await adminApi<EmailCampaignRow>(
      "/admin/email-campaigns",
      { method: "POST", body: JSON.stringify(payload) },
    );
    revalidatePath("/email-campaigns");
    return { ok: true, campaign };
  } catch (error) {
    return { ok: false, error: describeError(error) };
  }
}

export async function cancelEmailCampaignAction(
  campaignId: string,
): Promise<MutationResult> {
  try {
    await adminApi<EmailCampaignRow>(
      `/admin/email-campaigns/${encodeURIComponent(campaignId)}/cancel`,
      { method: "POST" },
    );
    revalidatePath("/email-campaigns");
    revalidatePath(`/email-campaigns/${campaignId}`);
    return { ok: true };
  } catch (error) {
    return { ok: false, error: describeError(error) };
  }
}

export async function updateEmailCampaignAction(
  campaignId: string,
  payload: {
    country?: EmailCampaignCountry;
    versions: EmailCampaignVersions;
    scheduledAt: string;
  },
): Promise<EmailCampaignSendResult> {
  try {
    const campaign = await adminApi<EmailCampaignRow>(
      `/admin/email-campaigns/${encodeURIComponent(campaignId)}`,
      { method: "PATCH", body: JSON.stringify(payload) },
    );
    revalidatePath("/email-campaigns");
    revalidatePath(`/email-campaigns/${campaignId}`);
    return { ok: true, campaign };
  } catch (error) {
    return { ok: false, error: describeError(error) };
  }
}

export async function sendEmailCampaignNowAction(
  campaignId: string,
): Promise<MutationResult> {
  try {
    await adminApi<EmailCampaignRow>(
      `/admin/email-campaigns/${encodeURIComponent(campaignId)}/send-now`,
      { method: "POST" },
    );
    revalidatePath("/email-campaigns");
    revalidatePath(`/email-campaigns/${campaignId}`);
    return { ok: true };
  } catch (error) {
    return { ok: false, error: describeError(error) };
  }
}

export interface EmailCampaignImageResult extends MutationResult {
  image?: EmailCampaignImageUpload;
}

export async function uploadEmailCampaignImageAction(
  formData: FormData,
): Promise<EmailCampaignImageResult> {
  try {
    const image = await adminApiForm<EmailCampaignImageUpload>(
      "/admin/email-campaigns/images",
      "POST",
      formData,
    );
    return { ok: true, image };
  } catch (error) {
    return { ok: false, error: describeError(error) };
  }
}

export interface AlertsResult extends MutationResult {
  data?: Paginated<AdminAlert>;
}

export async function getAlertsAction(filters: {
  page?: number;
  limit?: number;
  category?: AdminAlertCategory;
  severity?: AdminAlertSeverity;
  unread?: boolean;
}): Promise<AlertsResult> {
  const query = new URLSearchParams({
    page: String(filters.page ?? 1),
    limit: String(filters.limit ?? 20),
  });
  if (filters.category) query.set("category", filters.category);
  if (filters.severity) query.set("severity", filters.severity);
  if (filters.unread) query.set("unread", "true");
  try {
    const data = await adminApi<Paginated<AdminAlert>>(
      `/admin/alerts?${query.toString()}`,
    );
    return { ok: true, data };
  } catch (error) {
    return { ok: false, error: describeError(error) };
  }
}

export interface UnreadAlertsResult extends MutationResult {
  count?: number;
}

export async function getUnreadAlertCountAction(): Promise<UnreadAlertsResult> {
  try {
    const result = await adminApi<{ count: number }>(
      "/admin/alerts/unread-count",
    );
    return { ok: true, count: result.count };
  } catch (error) {
    return { ok: false, error: describeError(error) };
  }
}

export async function markAlertsReadAction(
  ids: string[],
): Promise<MutationResult> {
  try {
    await adminApi("/admin/alerts/read", {
      method: "POST",
      body: JSON.stringify({ ids }),
    });
  } catch (error) {
    return { ok: false, error: describeError(error) };
  }
  revalidatePath("/alerts");
  return { ok: true };
}

export async function markAllAlertsReadAction(): Promise<MutationResult> {
  try {
    await adminApi("/admin/alerts/read-all", { method: "POST" });
  } catch (error) {
    return { ok: false, error: describeError(error) };
  }
  revalidatePath("/alerts");
  return { ok: true };
}

export interface UpdateReferralSettingsResult extends MutationResult {
  settings?: ReferralSettings;
}

export async function updateReferralSettingsAction(changes: {
  enabled?: boolean;
  rewardNgn?: string;
  rewardXof?: string;
}): Promise<UpdateReferralSettingsResult> {
  try {
    const settings = await adminApi<ReferralSettings>(
      "/admin/referrals/settings",
      { method: "PATCH", body: JSON.stringify(changes) },
    );
    revalidatePath("/referrals");
    return { ok: true, settings };
  } catch (error) {
    return { ok: false, error: describeError(error) };
  }
}

export async function markFeedbackReadAction(
  id: string,
): Promise<MutationResult> {
  try {
    await adminApi(`/admin/feedback/${encodeURIComponent(id)}/read`, {
      method: "PATCH",
    });
  } catch (error) {
    return { ok: false, error: describeError(error) };
  }
  revalidatePath("/feedback");
  return { ok: true };
}
