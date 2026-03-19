export interface EmailAttachmentRecord {
  id: number
  filename: string
  mime_type: string
  size_bytes: number
  content_id?: string
  disposition?: string
  is_inline: number | boolean
  download_url: string
}

export interface EmailLinkRecord {
  id: number
  url: string
  anchor_text?: string
  source_part?: string
  is_tracking_like: number | boolean
}

export interface EmailRecord {
  id: number
  message_id: string
  subject: string
  sender: string
  received_at: string
  body: string
  raw_body?: string
  raw_eml_uri?: string
  body_html_uri?: string
  has_html?: number | boolean
  attachment_count?: number
  inline_asset_count?: number
  category: string
  confidence: number
  reasoning: string
  status: 'draft_ready' | 'pending_review' | 'sent' | 'approved' | 'rejected' | 'send_failed' | 'ignored_no_reply'

  reply_text: string

  sent_at: string | null
  created_at: string
  attachments?: EmailAttachmentRecord[]
  links?: EmailLinkRecord[]
  raw_message_url?: string
  html_preview_url?: string
}

export interface EmailListResponse {
  total: number
  page: number
  per_page: number
  emails: EmailRecord[]
}

export interface StatsResponse {
  total: number
  draft_ready: number
  sent: number
  rejected: number
  send_failed: number
  ignored_no_reply: number
  review_send_rate: number


  avg_confidence: number
  categories: { category: string; cnt: number }[]
  daily: { day: string; handled: number; pending: number }[]
}

export interface AuthUser {
  name: string
  email: string
  oid?: string
  demo_mode?: boolean
}


export interface MailConfigForm {
  email_type: string
  mail_provider: string
  demo_mode: boolean
  imap_host: string
  imap_port: number
  imap_username: string
  imap_password: string
  imap_use_ssl: boolean
  imap_folder: string
  smtp_host: string
  smtp_port: number
  smtp_username: string
  smtp_password: string
  smtp_use_tls: boolean
  smtp_use_ssl: boolean
  mail_from_name: string
}

export interface MailTemplateOption {
  label: string
  imap_host: string
  imap_port: number
  imap_use_ssl: boolean
  smtp_host: string
  smtp_port: number
  smtp_use_tls: boolean
  smtp_use_ssl: boolean
}

export interface MailRuntimeStatus {
  current_provider: string
  mode: 'demo' | 'live'
  demo_mode: boolean
  live_mode: boolean
  imap_username: string
  imap_folder: string
  mail_from_name: string
  health: string
  health_message: string
  last_fetch_time: string
  last_fetch_status: string
  last_fetch_message: string
  last_send_time: string
  last_send_status: string
  last_send_message: string
  last_error: string
}

export interface MailConfigResponse {
  success?: boolean
  message?: string
  config: MailConfigForm
  templates: Record<string, MailTemplateOption>
  status: MailRuntimeStatus
}

export interface SettingsResponse {
  provider: string
  demo_mode: boolean
  requires_auth: boolean
  display_name: string
  healthy: boolean
  message: string
  features: {
    microsoft_auth: boolean
  }
}

export const CATEGORY_LABELS: Record<string, string> = {
  pricing_inquiry: '询价/报价',
  order_cancellation: '取消订单/退款',
  order_tracking: '订单追踪',
  shipping_time: '运输时间查询',
  shipping_exception: '运输异常',
  billing_invoice: '账单/发票',
  non_business: '非业务邮件（无需回复）',
}


export const CATEGORY_COLORS: Record<string, string> = {
  pricing_inquiry: '#3B82F6',
  order_cancellation: '#EF4444',
  order_tracking: '#10B981',
  shipping_time: '#F59E0B',
  shipping_exception: '#F97316',
  billing_invoice: '#6366F1',
  non_business: '#64748B',
}


export const STATUS_LABELS: Record<string, string> = {
  draft_ready: '草稿待审核',
  pending_review: '草稿待审核',
  sent: '已发送',
  approved: '已发送',
  rejected: '已拒绝',
  send_failed: '发送失败（可重试）',
  ignored_no_reply: '已忽略（无需回复）',
}


