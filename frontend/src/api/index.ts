import type {
  AuthUser,
  EmailAttachmentRecord,
  EmailListResponse,
  EmailLinkRecord,
  EmailRecord,
  MailConfigForm,
  MailConfigResponse,
  MailRuntimeStatus,
  MailTemplateOption,
  SettingsResponse,
  StatsResponse,
} from '../types'

const STORAGE_KEY = 'ai-email-review-pwa-demo-v2'
const NETWORK_DELAY_MS = 120

interface DemoDb {
  emails: EmailRecord[]
  queue: EmailRecord[]
  config: MailConfigForm
  status: MailRuntimeStatus
  user: AuthUser
  last_id: number
}

const MAIL_TEMPLATES: Record<string, MailTemplateOption> = {
  gmail: {
    label: 'Gmail / Google Workspace',
    imap_host: 'imap.gmail.com',
    imap_port: 993,
    imap_use_ssl: true,
    smtp_host: 'smtp.gmail.com',
    smtp_port: 587,
    smtp_use_tls: true,
    smtp_use_ssl: false,
  },
  microsoft365: {
    label: 'Microsoft 365 / Outlook',
    imap_host: 'outlook.office365.com',
    imap_port: 993,
    imap_use_ssl: true,
    smtp_host: 'smtp.office365.com',
    smtp_port: 587,
    smtp_use_tls: true,
    smtp_use_ssl: false,
  },
  qq: {
    label: 'QQ / Tencent Mail',
    imap_host: 'imap.qq.com',
    imap_port: 993,
    imap_use_ssl: true,
    smtp_host: 'smtp.qq.com',
    smtp_port: 465,
    smtp_use_tls: false,
    smtp_use_ssl: true,
  },
  aliyun: {
    label: 'Aliyun Enterprise Mail',
    imap_host: 'imap.mxhichina.com',
    imap_port: 993,
    imap_use_ssl: true,
    smtp_host: 'smtp.mxhichina.com',
    smtp_port: 465,
    smtp_use_tls: false,
    smtp_use_ssl: true,
  },
  custom: {
    label: 'Custom IMAP / SMTP',
    imap_host: 'imap.example.com',
    imap_port: 993,
    imap_use_ssl: true,
    smtp_host: 'smtp.example.com',
    smtp_port: 587,
    smtp_use_tls: true,
    smtp_use_ssl: false,
  },
}

function wait(ms = NETWORK_DELAY_MS) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function ok<T>(data: T): Promise<{ data: T }> {
  return wait().then(() => ({ data }))
}

function fail(message: string, status = 400): Promise<never> {
  const error: any = new Error(message)
  error.response = {
    status,
    data: {
      error: message,
      detail: message,
      message,
    },
  }
  return wait().then(() => Promise.reject(error))
}

function encodeDataUrl(content: string, mime = 'text/plain;charset=utf-8') {
  return `data:${mime},${encodeURIComponent(content)}`
}

function formatIso(dateText: string) {
  return new Date(dateText).toISOString()
}

function attachmentRecord(id: number, filename: string, mimeType: string, content: string, inline = false, contentId?: string): EmailAttachmentRecord {
  return {
    id,
    filename,
    mime_type: mimeType,
    size_bytes: new TextEncoder().encode(content).length,
    content_id: contentId,
    disposition: inline ? 'inline' : 'attachment',
    is_inline: inline,
    download_url: encodeDataUrl(content, mimeType.includes('text/') || mimeType.includes('svg') ? `${mimeType};charset=utf-8` : mimeType),
  }
}

function linkRecord(id: number, url: string, anchorText?: string, tracking = false): EmailLinkRecord {
  return {
    id,
    url,
    anchor_text: anchorText,
    source_part: 'body',
    is_tracking_like: tracking,
  }
}

function replyTemplate(category: string, sender: string) {
  const name = sender.split('@')[0]
  const templates: Record<string, string> = {
    pricing_inquiry: `您好，${name}：\n\n已收到您的报价咨询。演示版已将此邮件标记为“报价类”，建议下一步由销售同事补充运输方案、时效和报价明细后发送。\n\n此致\n客户服务团队`,
    order_tracking: `您好，${name}：\n\n我们已收到您的订单追踪请求。演示版建议客服在正式环境中查询物流节点后，补充预计到港时间并回复客户。\n\n此致\n客户服务团队`,
    shipping_exception: `您好，${name}：\n\n关于您反馈的运输异常，我们已在演示系统中将该邮件提升为“需要重点审核”。建议下一步补充索赔流程、现场照片核对结果和处理时点后再发送。\n\n此致\n客户服务团队`,
    billing_invoice: `您好，${name}：\n\n已收到您的发票问题反馈。演示版建议财务同事核对合同金额、发票号码和税额后，重新确认并回函。\n\n此致\n客户服务团队`,
    order_cancellation: `您好，${name}：\n\n我们已收到取消订单申请。演示版建议在正式环境中进一步核对订单状态、退款条件和审批记录后，再由人工确认发送。\n\n此致\n客户服务团队`,
    shipping_time: `您好，${name}：\n\n关于运输时效咨询，演示版已生成初步草稿。建议下一步补充航线、舱位和预计到达日期后发送。\n\n此致\n客户服务团队`,
    non_business: `系统判定为非业务邮件，默认无需回复。`,
  }
  return templates[category] || `您好，${name}：\n\n邮件已收到，演示版建议人工审核后再发送正式回复。\n\n此致\n客户服务团队`
}

function makeEmail(
  id: number,
  messageId: string,
  subject: string,
  sender: string,
  receivedAt: string,
  body: string,
  category: EmailRecord['category'],
  confidence: number,
  reasoning: string,
  status: EmailRecord['status'],
  options?: {
    attachments?: EmailAttachmentRecord[]
    links?: EmailLinkRecord[]
    html?: string
    rawBody?: string
    sentAt?: string | null
    replyText?: string
  },
): EmailRecord {
  const html = options?.html || ''
  const raw = options?.rawBody || body
  return {
    id,
    message_id: messageId,
    subject,
    sender,
    received_at: formatIso(receivedAt),
    body,
    raw_body: raw,
    raw_eml_uri: encodeDataUrl(`Message-ID: ${messageId}\nFrom: ${sender}\nDate: ${receivedAt}\nSubject: ${subject}\n\n${raw}`),
    body_html_uri: html ? encodeDataUrl(html, 'text/html;charset=utf-8') : '',
    has_html: !!html,
    attachment_count: options?.attachments?.length || 0,
    inline_asset_count: options?.attachments?.filter((item) => !!item.is_inline).length || 0,
    category,
    confidence,
    reasoning,
    status,
    reply_text: options?.replyText || replyTemplate(category, sender),
    sent_at: options?.sentAt || null,
    created_at: formatIso(receivedAt),
    attachments: options?.attachments || [],
    links: options?.links || [],
    raw_message_url: encodeDataUrl(`Message-ID: ${messageId}\nFrom: ${sender}\nDate: ${receivedAt}\nSubject: ${subject}\n\n${raw}`),
    html_preview_url: html ? encodeDataUrl(html, 'text/html;charset=utf-8') : '',
  }
}

function seedEmails() {
  const damageAttachment = attachmentRecord(
    3001,
    'damage-report.txt',
    'text/plain',
    'Damage report: carton deformation observed on 3 boxes. Photos archived by warehouse team.',
  )
  const logoAttachment = attachmentRecord(
    3002,
    'demo-logo.svg',
    'image/svg+xml',
    `<svg xmlns='http://www.w3.org/2000/svg' width='180' height='48'><rect width='180' height='48' rx='14' fill='#0f172a'/><text x='90' y='30' font-size='16' fill='white' text-anchor='middle'>Email Review Demo</text></svg>`,
    true,
    'demo-logo',
  )

  return [
    makeEmail(
      1,
      'demo-260319-001',
      '询价：Sea Freight 服务报价',
      'zhang.manager@sample-client.com',
      '2026-03-19T14:18:00+08:00',
      '您好，\n我想咨询从上海到洛杉矶的海运服务报价。\n我们预计有 5 个集装箱需要运输。\n请提供时效、费用以及舱位建议。\n谢谢。',
      'pricing_inquiry',
      0.93,
      '主题和正文同时出现“报价、海运、集装箱”等词，属于典型询价邮件，建议进入销售回复草稿流程。',
      'draft_ready',
      {
        links: [linkRecord(5001, 'https://example.com/rates', '报价参考页')],
      },
    ),
    makeEmail(
      2,
      'demo-260319-002',
      '订单追踪 - ORD123456',
      'li.ops@northport-logistics.com',
      '2026-03-19T11:42:00+08:00',
      '你好，\n请帮忙查询订单 ORD123456 当前运输状态，客户想了解预计到港时间。',
      'order_tracking',
      0.89,
      '邮件明确包含订单号和追踪诉求，系统建议调用物流节点查询后补充正式回复。',
      'sent',
      {
        sentAt: formatIso('2026-03-19T12:10:00+08:00'),
      },
    ),
    makeEmail(
      3,
      'demo-260319-003',
      '紧急：货物损坏索赔',
      'claim@eastbuyer.com',
      '2026-03-19T09:10:00+08:00',
      '客服部门，\n我们收到的货物中有部分包装破损，内部商品受损。\n订单号：ORD789012\n受损数量：3箱\n请尽快处理我们的索赔申请。',
      'shipping_exception',
      0.66,
      '内容包含“破损、受损、索赔”等异常关键词，系统建议进入重点人工审核并补充索赔流程。',
      'send_failed',
      {
        attachments: [damageAttachment],
        links: [linkRecord(5002, 'https://example.com/claims/policy', '索赔政策说明')],
      },
    ),
    makeEmail(
      4,
      'demo-260318-004',
      '发票问题咨询',
      'accounting@company-a.com',
      '2026-03-18T18:05:00+08:00',
      '财务部门您好，\n我们收到贵司的发票，但发现金额与合同不符。\n合同金额：$15,000\n发票金额：$18,000\n请核实并重新开具正确的发票。',
      'billing_invoice',
      0.95,
      '正文直接出现“发票、合同金额、重新开具”等关键词，应归入账单/发票类。',
      'draft_ready',
    ),
    makeEmail(
      5,
      'demo-260318-005',
      '取消订单申请',
      'chen.pm@retail-group.com',
      '2026-03-18T10:36:00+08:00',
      '你好，\n由于客户原因，我们需要取消订单 ORD345678。\n请协助办理退款手续。',
      'order_cancellation',
      0.91,
      '邮件表达清晰，涉及取消订单和退款流程，适合进入人工复核。',
      'rejected',
      {
        replyText: '您好，\n演示版中该邮件被人工标记为拒绝处理，用于展示审核流中的停止动作。',
      },
    ),
    makeEmail(
      6,
      'demo-260317-006',
      '运输时间咨询',
      'procurement@company-b.com',
      '2026-03-17T16:20:00+08:00',
      '您好，\n我们想了解从深圳到鹿特丹的空运服务，大概需要多少天可以到达？\n我们有急件需要尽快安排。',
      'shipping_time',
      0.83,
      '这是典型的运输时效咨询，建议补充航班/仓位信息后生成最终回复。',
      'pending_review',
    ),
    makeEmail(
      7,
      'demo-260316-007',
      'Microsoft 365 安全提醒',
      'noreply@microsoft.com',
      '2026-03-16T08:55:00+08:00',
      '您的 Microsoft 365 账户有新的安全登录活动。\n如果这不是您的操作，请立即更改密码。\n此邮件由系统自动发送，请勿回复。',
      'non_business',
      0.98,
      '系统通知邮件，无业务处理诉求，默认归入无需回复。',
      'ignored_no_reply',
    ),
    makeEmail(
      8,
      'demo-260315-008',
      '本周特惠活动',
      'marketing@some-store.com',
      '2026-03-15T19:12:00+08:00',
      '尊敬的客户，\n本周限时特惠活动开始啦！全场商品 5 折起。',
      'non_business',
      0.97,
      '营销触达邮件，不属于客服业务往来。',
      'ignored_no_reply',
      {
        attachments: [logoAttachment],
        html: `<html><body style="font-family:Arial,sans-serif;padding:24px"><h2>Email Review Demo</h2><p><img src="${logoAttachment.download_url}" alt="demo logo" width="180" /></p><p>Enjoy up to 50% off this week.</p><p><a href="https://example.com/campaign?utm_source=email&utm_campaign=spring">Open campaign page</a></p></body></html>`,
        links: [linkRecord(5003, 'https://example.com/campaign?utm_source=email&utm_campaign=spring', '活动页面', true)],
      },
    ),
  ]
}

function queueEmails() {
  return [
    makeEmail(
      9,
      'demo-queue-009',
      'Customs delay update request',
      'ops@eurotrade.com',
      '2026-03-19T15:28:00+08:00',
      'Hi team,\nCould you please confirm the current customs clearance status for shipment ET-9917? The customer is asking whether the delay will affect the committed delivery date.',
      'shipping_exception',
      0.74,
      '海关延误属于运输异常，需要人工检查时效承诺和升级路径。',
      'draft_ready',
      {
        links: [linkRecord(5004, 'https://example.com/track/ET-9917', 'Track shipment ET-9917')],
      },
    ),
    makeEmail(
      10,
      'demo-queue-010',
      'Quote request for rail + trucking combination',
      'salesops@westfreight.com',
      '2026-03-19T15:33:00+08:00',
      'Hello,\nWe need a combined rail and last-mile trucking quotation for three containers from Chengdu to Hamburg. Please advise on available routing and a rough budget range.',
      'pricing_inquiry',
      0.88,
      '包含组合运输、预算和报价诉求，属于询价类。',
      'draft_ready',
    ),
    makeEmail(
      11,
      'demo-queue-011',
      'Please reissue invoice INV-20260317',
      'finance@partner-co.com',
      '2026-03-19T15:37:00+08:00',
      'Dear finance team,\nThe tax number on invoice INV-20260317 appears incorrect. Please reissue the invoice with the updated information attached below.',
      'billing_invoice',
      0.92,
      '发票重开、税号校正，属于账单/发票类。',
      'draft_ready',
    ),
    makeEmail(
      12,
      'demo-queue-012',
      'Weekly product digest',
      'newsletter@vendor.io',
      '2026-03-19T15:41:00+08:00',
      'This is your weekly digest. No action required.',
      'non_business',
      0.99,
      '系统型订阅邮件，无需业务回复。',
      'ignored_no_reply',
    ),
  ]
}

function defaultConfig(): MailConfigForm {
  return {
    email_type: 'gmail',
    mail_provider: 'mock',
    demo_mode: true,
    imap_host: MAIL_TEMPLATES.gmail.imap_host,
    imap_port: MAIL_TEMPLATES.gmail.imap_port,
    imap_username: 'demo@sample-company.com',
    imap_password: 'demo-app-password',
    imap_use_ssl: MAIL_TEMPLATES.gmail.imap_use_ssl,
    imap_folder: 'INBOX',
    smtp_host: MAIL_TEMPLATES.gmail.smtp_host,
    smtp_port: MAIL_TEMPLATES.gmail.smtp_port,
    smtp_username: 'demo@sample-company.com',
    smtp_password: 'demo-app-password',
    smtp_use_tls: MAIL_TEMPLATES.gmail.smtp_use_tls,
    smtp_use_ssl: MAIL_TEMPLATES.gmail.smtp_use_ssl,
    mail_from_name: 'Email Review Demo',
  }
}

function defaultStatus(): MailRuntimeStatus {
  return {
    current_provider: 'mock',
    mode: 'demo',
    demo_mode: true,
    live_mode: false,
    imap_username: 'demo@sample-company.com',
    imap_folder: 'INBOX',
    mail_from_name: 'Email Review Demo',
    health: 'demo',
    health_message: 'Browser-only demo workspace is ready',
    last_fetch_time: formatIso('2026-03-19T15:00:00+08:00'),
    last_fetch_status: 'idle',
    last_fetch_message: 'No new emails fetched yet',
    last_send_time: formatIso('2026-03-19T12:10:00+08:00'),
    last_send_status: 'success',
    last_send_message: 'Last demo draft marked as sent',
    last_error: '',
  }
}

function makeDb(): DemoDb {
  return {
    emails: seedEmails(),
    queue: queueEmails(),
    config: defaultConfig(),
    status: defaultStatus(),
    user: {
      name: 'Demo Reviewer',
      email: 'demo@sample-company.com',
      demo_mode: true,
    },
    last_id: 12,
  }
}

function loadDb(): DemoDb {
  const raw = localStorage.getItem(STORAGE_KEY)
  if (!raw) {
    const db = makeDb()
    saveDb(db)
    return db
  }
  try {
    return JSON.parse(raw) as DemoDb
  } catch {
    const db = makeDb()
    saveDb(db)
    return db
  }
}

function saveDb(db: DemoDb) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(db))
}

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T
}

function deriveSettings(db: DemoDb): SettingsResponse {
  return {
    provider: db.config.demo_mode ? 'mock' : 'imap_smtp',
    demo_mode: db.config.demo_mode,
    requires_auth: false,
    display_name: db.config.demo_mode ? 'PWA Demo' : 'IMAP / SMTP Demo',
    healthy: db.status.health !== 'error',
    message: db.status.health_message,
    features: {
      microsoft_auth: false,
    },
  }
}

function currentNow() {
  return new Date().toISOString()
}

function computeStats(emails: EmailRecord[]): StatsResponse {
  const categoriesMap = new Map<string, number>()
  let draftReady = 0
  let sent = 0
  let rejected = 0
  let failed = 0
  let ignored = 0
  let totalConfidence = 0

  for (const email of emails) {
    categoriesMap.set(email.category, (categoriesMap.get(email.category) || 0) + 1)
    totalConfidence += email.confidence || 0
    if (['draft_ready', 'pending_review'].includes(email.status)) draftReady += 1
    if (['sent', 'approved'].includes(email.status)) sent += 1
    if (email.status === 'rejected') rejected += 1
    if (email.status === 'send_failed') failed += 1
    if (email.status === 'ignored_no_reply') ignored += 1
  }

  const newest = emails
    .map((item) => new Date(item.received_at).getTime())
    .filter((v) => !Number.isNaN(v))
    .sort((a, b) => b - a)[0] || Date.now()

  const daily = Array.from({ length: 7 }).map((_, index) => {
    const date = new Date(newest)
    date.setDate(date.getDate() - (6 - index))
    const dayKey = date.toISOString().slice(0, 10)
    const dayEmails = emails.filter((email) => email.received_at.slice(0, 10) === dayKey)
    return {
      day: dayKey,
      handled: dayEmails.filter((email) => ['sent', 'approved', 'ignored_no_reply', 'rejected'].includes(email.status)).length,
      pending: dayEmails.filter((email) => ['draft_ready', 'pending_review', 'send_failed'].includes(email.status)).length,
    }
  })

  const total = emails.length
  return {
    total,
    draft_ready: draftReady,
    sent,
    rejected,
    send_failed: failed,
    ignored_no_reply: ignored,
    review_send_rate: total ? Number(((sent / total) * 100).toFixed(1)) : 0,
    avg_confidence: total ? Number((totalConfidence / total).toFixed(2)) : 0,
    categories: Array.from(categoriesMap.entries())
      .map(([category, cnt]) => ({ category, cnt }))
      .sort((a, b) => b.cnt - a.cnt),
    daily,
  }
}

function filterEmails(
  emails: EmailRecord[],
  params: { page?: number; per_page?: number; status?: string; category?: string; search?: string },
): EmailListResponse {
  const page = Number(params.page || 1)
  const perPage = Number(params.per_page || 20)
  const search = (params.search || '').trim().toLowerCase()
  let filtered = [...emails]

  if (params.status) {
    filtered = filtered.filter((email) => email.status === params.status)
  }
  if (params.category) {
    filtered = filtered.filter((email) => email.category === params.category)
  }
  if (search) {
    filtered = filtered.filter((email) => {
      const haystack = `${email.sender} ${email.subject} ${email.body}`.toLowerCase()
      return haystack.includes(search)
    })
  }

  filtered.sort((a, b) => new Date(b.received_at).getTime() - new Date(a.received_at).getTime())
  const total = filtered.length
  const start = (page - 1) * perPage
  return {
    total,
    page,
    per_page: perPage,
    emails: clone(filtered.slice(start, start + perPage)),
  }
}

export const authApi = {
  async getStatus() {
    const db = loadDb()
    return ok({ authenticated: true, user: clone(db.user) })
  },
  async getMe() {
    const db = loadDb()
    return ok(clone(db.user))
  },
  async login() {
    return ok({ success: true })
  },
  async logout() {
    return ok({ success: true })
  },
}

export const settingsApi = {
  async getSettings() {
    const db = loadDb()
    return ok(deriveSettings(db))
  },
  async getHealth() {
    const db = loadDb()
    return ok({ healthy: db.status.health !== 'error', message: db.status.health_message })
  },
  async getMailConfig() {
    const db = loadDb()
    const payload: MailConfigResponse = {
      success: true,
      message: 'Demo configuration loaded',
      config: clone(db.config),
      templates: clone(MAIL_TEMPLATES),
      status: clone(db.status),
    }
    return ok(payload)
  },
  async saveMailConfig(payload: Record<string, unknown>) {
    const db = loadDb()
    db.config = {
      ...db.config,
      ...(payload as MailConfigForm),
      mail_provider: (payload.demo_mode ? 'mock' : 'imap_smtp') as string,
    }
    db.status = {
      ...db.status,
      current_provider: db.config.demo_mode ? 'mock' : 'imap_smtp',
      mode: db.config.demo_mode ? 'demo' : 'live',
      demo_mode: db.config.demo_mode,
      live_mode: !db.config.demo_mode,
      imap_username: db.config.imap_username,
      imap_folder: db.config.imap_folder,
      mail_from_name: db.config.mail_from_name,
      health: db.config.demo_mode ? 'demo' : 'healthy',
      health_message: db.config.demo_mode
        ? 'Browser-only demo workspace is ready'
        : 'Live mode is simulated in the browser demo',
    }
    saveDb(db)
    const response: MailConfigResponse = {
      success: true,
      message: db.config.demo_mode
        ? 'Demo mode saved. The browser-only workspace is ready.'
        : 'Live-mode form values saved locally for the demo.',
      config: clone(db.config),
      templates: clone(MAIL_TEMPLATES),
      status: clone(db.status),
    }
    return ok(response)
  },
  async testImap(payload: Record<string, unknown>) {
    if (!payload.imap_username || !payload.imap_host || !payload.imap_port) {
      return fail('Please fill in IMAP host, port, and mailbox account first.')
    }
    const db = loadDb()
    db.status.last_fetch_time = currentNow()
    db.status.last_fetch_status = 'success'
    db.status.last_fetch_message = 'IMAP fields look valid in the browser demo.'
    db.status.health = payload.demo_mode ? 'demo' : 'healthy'
    db.status.health_message = payload.demo_mode ? 'Demo mode validated' : 'Live settings validated in demo mode'
    saveDb(db)
    return ok({ success: true, message: 'IMAP validation passed in the browser demo.' })
  },
  async testSmtp(payload: Record<string, unknown>) {
    if (!payload.smtp_host || !payload.smtp_port || !payload.smtp_username) {
      return fail('Please fill in SMTP host, port, and sender account first.')
    }
    const db = loadDb()
    db.status.last_send_time = currentNow()
    db.status.last_send_status = 'success'
    db.status.last_send_message = 'SMTP fields look valid in the browser demo.'
    saveDb(db)
    return ok({ success: true, message: 'SMTP validation passed in the browser demo.' })
  },
}

export const emailApi = {
  async fetchEmails(top = 10) {
    const db = loadDb()
    const batchSize = Math.min(Math.max(top, 1), 2, db.queue.length)
    const batch = db.queue.splice(0, batchSize)
    if (batch.length) {
      db.emails = [...batch, ...db.emails]
      db.status.last_fetch_time = currentNow()
      db.status.last_fetch_status = 'success'
      db.status.last_fetch_message = `Fetched ${batch.length} new demo email(s).`
      db.last_id = Math.max(db.last_id, ...batch.map((item) => item.id))
      saveDb(db)
    }
    return ok({ processed: batch.length, skipped: 0 })
  },

  async listEmails(params: {
    page?: number
    per_page?: number
    status?: string
    category?: string
    search?: string
  }) {
    const db = loadDb()
    return ok(filterEmails(db.emails, params))
  },

  async getEmail(id: number) {
    const db = loadDb()
    const email = db.emails.find((item) => item.id === id)
    if (!email) return fail('Email not found', 404)
    return ok(clone(email))
  },

  async approveEmail(id: number, replyText?: string) {
    const db = loadDb()
    const email = db.emails.find((item) => item.id === id)
    if (!email) return fail('Email not found', 404)
    email.reply_text = replyText || email.reply_text
    email.status = 'sent'
    email.sent_at = currentNow()
    db.status.last_send_time = email.sent_at
    db.status.last_send_status = 'success'
    db.status.last_send_message = `Draft for “${email.subject}” marked as sent in demo mode.`
    saveDb(db)
    return ok({ success: true, message: 'Draft marked as sent in the browser demo.' })
  },

  async rejectEmail(id: number) {
    const db = loadDb()
    const email = db.emails.find((item) => item.id === id)
    if (!email) return fail('Email not found', 404)
    email.status = 'rejected'
    saveDb(db)
    return ok({ success: true, message: 'Email rejected in the browser demo.' })
  },

  async getStats() {
    const db = loadDb()
    return ok(computeStats(db.emails))
  },
}

export const api = {
  async resetDemoData() {
    const db = makeDb()
    saveDb(db)
    return ok({ success: true })
  },
}

export default api
