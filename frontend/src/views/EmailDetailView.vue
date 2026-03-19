<template>
  <div class="page-shell">
    <div class="page-container">
      <div class="mb-4 flex items-center gap-2 text-sm text-slate-500">
        <router-link to="/emails" class="hover:text-sky-600 transition-colors">{{ t('nav.emails') }}</router-link>
        <ChevronRight class="w-4 h-4" />
        <span class="text-slate-900">{{ t('emailDetail.title') }}</span>
      </div>

      <div v-if="emailStore.loading" class="soft-panel">
        <div class="soft-panel__body">
          <div class="empty-card">
            <div class="w-12 h-12 border-4 border-blue-200 border-t-blue-500 rounded-full animate-spin mx-auto mb-4"></div>
            {{ t('actions.loading') }}
          </div>
        </div>
      </div>

      <template v-else-if="email">
        <section class="page-hero">
          <div class="page-hero__row">
            <div>
              <span class="page-hero__eyebrow">
                <MessageSquare class="w-4 h-4" />
                {{ isEn ? 'Draft review' : '草稿审核' }}
              </span>
              <h1>{{ email.subject || '(No Subject)' }}</h1>
              <p>{{ email.sender }} · {{ formatDate(email.received_at) }}</p>
            </div>
            <div class="page-actions">
              <StatusBadge :status="email.status" />
              <span class="pill-chip" :style="{ backgroundColor: `${getCategoryColor(email.category)}18`, color: getCategoryColor(email.category) }">
                {{ t(`category.${email.category}`) || email.category }}
              </span>
            </div>
          </div>
        </section>

        <section class="soft-grid">
          <div class="stack-grid">
            <article class="soft-panel">
              <div class="soft-panel__header">
                <div class="soft-panel__title">
                  <h3>{{ t('emailDetail.originalEmail') }}</h3>
                  <p>{{ isEn ? 'Sender context, original content, and stored artifacts in one place.' : '发件人上下文、原始正文和存档内容放在一起查看。' }}</p>
                </div>
              </div>
              <div class="soft-panel__body space-y-4">
                <div class="queue-item">
                  <div class="queue-item__meta min-w-0">
                    <strong>{{ email.sender }}</strong>
                    <p>{{ formatDate(email.received_at) }}</p>
                  </div>
                  <div class="queue-item__aux">{{ email.message_id }}</div>
                </div>

                <div class="form-surface whitespace-pre-wrap leading-7 text-slate-700">{{ email.body || '(No content)' }}</div>

                <div class="grid md:grid-cols-2 gap-3">
                  <div class="form-surface">
                    <div class="helper-note mb-2">{{ isEn ? 'HTML body' : 'HTML 正文' }}</div>
                    <div class="font-medium text-slate-900">{{ email.has_html ? (isEn ? 'Available' : '可用') : (isEn ? 'Not available' : '无') }}</div>
                  </div>
                  <div class="form-surface">
                    <div class="helper-note mb-2">{{ isEn ? 'Stored assets' : '存储内容' }}</div>
                    <div class="font-medium text-slate-900">{{ email.attachment_count || 0 }} {{ isEn ? 'attachments' : '附件' }} · {{ email.inline_asset_count || 0 }} {{ isEn ? 'inline assets' : '内联资源' }}</div>
                  </div>
                </div>
              </div>
            </article>

            <article class="soft-panel">
              <div class="soft-panel__header">
                <div class="soft-panel__title">
                  <h3>{{ isEn ? 'Stored email artifacts' : '邮件存档内容' }}</h3>
                  <p>{{ isEn ? 'Open the preserved HTML snapshot, raw message, and files when needed.' : '需要时可直接打开 HTML 快照、原始邮件和附件。' }}</p>
                </div>
                <div class="page-actions">
                  <a v-if="email.html_preview_url" :href="openApiUrl(email.html_preview_url)" target="_blank" rel="noopener noreferrer" class="secondary-action">
                    <FileText class="w-4 h-4" />
                    {{ isEn ? 'HTML snapshot' : 'HTML 快照' }}
                  </a>
                  <a v-if="email.raw_message_url" :href="openApiUrl(email.raw_message_url)" target="_blank" rel="noopener noreferrer" class="secondary-action">
                    <ExternalLink class="w-4 h-4" />
                    {{ isEn ? 'Raw EML' : '原始 EML' }}
                  </a>
                </div>
              </div>
              <div class="soft-panel__body space-y-4">
                <div v-if="email.attachments?.length" class="queue-list">
                  <div v-for="attachment in email.attachments" :key="attachment.id" class="queue-item">
                    <div class="queue-item__meta min-w-0">
                      <strong class="truncate">{{ attachment.filename }}</strong>
                      <p>{{ attachment.mime_type }} · {{ formatFileSize(attachment.size_bytes) }}<span v-if="attachment.is_inline"> · {{ isEn ? 'inline asset' : '内联资源' }}</span></p>
                    </div>
                    <div class="queue-item__aux">
                      <a :href="openApiUrl(attachment.download_url)" target="_blank" rel="noopener noreferrer" class="secondary-action">
                        <Paperclip class="w-4 h-4" />
                        {{ isEn ? 'Open' : '打开' }}
                      </a>
                    </div>
                  </div>
                </div>
                <div v-else class="empty-card">{{ isEn ? 'No attachments were stored for this email.' : '该邮件没有存储附件。' }}</div>

                <div>
                  <div class="helper-note mb-3">{{ isEn ? 'Extracted links' : '提取链接' }}</div>
                  <div v-if="email.links?.length" class="activity-list">
                    <a v-for="link in email.links" :key="link.id" :href="link.url" target="_blank" rel="noopener noreferrer" class="activity-item">
                      <div class="activity-item__meta min-w-0">
                        <strong class="truncate">{{ link.anchor_text || (isEn ? 'External link' : '外部链接') }}</strong>
                        <p class="truncate">{{ link.url }}</p>
                      </div>
                      <div class="activity-item__aux">{{ link.is_tracking_like ? (isEn ? 'tracking-like' : '疑似追踪') : '' }}</div>
                    </a>
                  </div>
                  <div v-else class="helper-note">{{ isEn ? 'No hyperlinks extracted.' : '未提取到超链接。' }}</div>
                </div>
              </div>
            </article>
          </div>

          <div class="stack-grid">
            <article class="soft-panel">
              <div class="soft-panel__header">
                <div class="soft-panel__title">
                  <h3>{{ t('emailDetail.aiAnalysis') }}</h3>
                  <p>{{ isEn ? 'Keep the AI explanation present, but let the operator stay in charge.' : '保留 AI 分析解释，但决定权始终在人工。' }}</p>
                </div>
              </div>
              <div class="soft-panel__body space-y-4">
                <div class="form-surface">
                  <div class="helper-note mb-2">{{ t('emailDetail.classification') }}</div>
                  <span class="badge" :style="{ backgroundColor: `${getCategoryColor(email.category)}18`, color: getCategoryColor(email.category) }">
                    {{ t(`category.${email.category}`) || email.category }}
                  </span>
                </div>
                <div class="form-surface">
                  <div class="helper-note mb-2">{{ isEn ? 'Review cue' : '审核提示' }}</div>
                  <div class="font-medium text-slate-900">{{ reviewCue }}</div>
                </div>
                <div v-if="email.reasoning" class="form-surface">
                  <div class="helper-note mb-2">{{ t('emailDetail.reasoning') }}</div>
                  <div class="text-slate-700 leading-7">{{ email.reasoning }}</div>
                </div>
              </div>
            </article>

            <article class="soft-panel">
              <div class="soft-panel__header">
                <div class="soft-panel__title">
                  <h3>{{ t('emailDetail.aiReply') }}</h3>
                  <p>{{ isEn ? 'Refine the generated draft, then send when you are ready.' : '编辑 AI 草稿，确认后再发送。' }}</p>
                </div>
              </div>
              <div class="soft-panel__body space-y-4">
                <div class="form-surface">
                  <textarea
                    v-model="editableReply"
                    rows="10"
                    class="w-full bg-transparent border-none outline-none resize-none leading-7 text-slate-700"
                    :placeholder="isEn ? 'AI generated reply will appear here...' : 'AI 生成的回复将显示在这里...'"
                    :disabled="!canEdit"
                  />
                </div>

                <button v-if="canApprove" class="primary-action w-full justify-center" :disabled="approving" @click="handleApprove">
                  <CheckCircle class="w-4 h-4" />
                  {{ approving ? t('actions.loading') : t('emailDetail.approveSend') }}
                </button>

                <div v-if="email.status === 'sent' || email.status === 'approved'" class="queue-item">
                  <div class="queue-item__meta"><strong>{{ t('status.sent') }}</strong><p>{{ isEn ? 'This draft has already been sent.' : '该草稿已经发送。' }}</p></div>
                </div>
                <div v-if="email.status === 'rejected'" class="queue-item">
                  <div class="queue-item__meta"><strong>{{ t('status.rejected') }}</strong><p>{{ isEn ? 'This item was intentionally stopped.' : '该事项已被人工拒绝。' }}</p></div>
                </div>
                <div v-if="email.status === 'ignored_no_reply'" class="queue-item">
                  <div class="queue-item__meta"><strong>{{ t('status.ignored_no_reply') }}</strong><p>{{ isEn ? 'This message does not require a reply.' : '该邮件无需回复。' }}</p></div>
                </div>

                <div v-if="canApprove" class="grid grid-cols-2 gap-3">
                  <button class="secondary-action justify-center" @click="handleReject" :disabled="rejecting">{{ t('emailDetail.reject') }}</button>
                  <button class="secondary-action justify-center" disabled :title="isEn ? 'Coming soon' : '即将推出'">{{ t('actions.regenerate') }}</button>
                </div>
              </div>
            </article>
          </div>
        </section>
      </template>

      <div v-else class="soft-panel">
        <div class="soft-panel__body">
          <div class="empty-card">
            <Mail class="w-10 h-10 text-slate-300 mx-auto mb-4" />
            <div class="mb-4">{{ t('emailDetail.notFound') }}</div>
            <router-link to="/emails" class="secondary-action inline-flex">
              <ArrowLeft class="w-4 h-4" />
              {{ t('actions.back') }}
            </router-link>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import {
  ChevronRight,
  MessageSquare,
  CheckCircle,
  ArrowLeft,
  Mail,
  Paperclip,
  FileText,
  ExternalLink,
} from 'lucide-vue-next'
import { useEmailStore } from '../stores/email'
import { useI18n } from '../composables/useI18n'
import StatusBadge from '../components/StatusBadge.vue'

const route = useRoute()
const emailStore = useEmailStore()
const { t, isEn } = useI18n()

const approving = ref(false)
const rejecting = ref(false)
const editableReply = ref('')

const email = computed(() => emailStore.currentEmail)

const canEdit = computed(() => {
  return email.value && ['draft_ready', 'pending_review', 'send_failed'].includes(email.value.status)
})

const canApprove = computed(() => {
  return email.value && ['draft_ready', 'pending_review', 'send_failed'].includes(email.value.status)
})

const reviewCue = computed(() => {
  const value = email.value?.confidence || 0
  if (value >= 0.85) return isEn.value ? 'Routine review' : '常规审核即可'
  if (value >= 0.65) return isEn.value ? 'Check key details before sending' : '发送前建议核对关键字段'
  return isEn.value ? 'Needs extra attention before sending' : '发送前建议重点复核'
})

const CATEGORY_COLORS: Record<string, string> = {
  pricing_inquiry: '#3B82F6',
  order_cancellation: '#EF4444',
  order_tracking: '#10B981',
  shipping_time: '#F59E0B',
  shipping_exception: '#F97316',
  billing_invoice: '#6366F1',
  non_business: '#64748B',
}

function getCategoryColor(category: string): string {
  return CATEGORY_COLORS[category] || '#94a3b8'
}

function formatDate(dateStr: string) {
  if (!dateStr) return '-'
  const d = new Date(dateStr)
  return d.toLocaleString(isEn.value ? 'en-US' : 'zh-CN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function formatFileSize(size?: number) {
  if (!size) return '0 B'
  if (size < 1024) return `${size} B`
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`
  return `${(size / (1024 * 1024)).toFixed(1)} MB`
}

function openApiUrl(path: string) {
  if (!path) return '#'
  if (path.startsWith('http') || path.startsWith('data:') || path.startsWith('blob:')) return path
  const base = (import.meta.env.VITE_API_BASE_URL || `http://${window.location.hostname}:5005`).replace(/\/$/, '')
  return `${base}${path}`
}

async function handleApprove() {
  if (!email.value) return
  approving.value = true
  try {
    await emailStore.approveEmail(email.value.id, editableReply.value)
  } finally {
    approving.value = false
  }
}

async function handleReject() {
  if (!email.value) return
  rejecting.value = true
  await emailStore.rejectEmail(email.value.id)
  rejecting.value = false
}

onMounted(async () => {
  const id = parseInt(route.params.id as string)
  await emailStore.loadEmail(id)
})

watch(
  () => email.value?.reply_text,
  (newVal) => {
    if (newVal) {
      editableReply.value = newVal
    }
  },
  { immediate: true }
)
</script>
