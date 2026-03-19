<template>
  <div class="page-shell">
    <div class="page-container">
      <section class="page-hero">
        <div class="page-hero__row">
          <div>
            <span class="page-hero__eyebrow">
              <Sparkles class="w-4 h-4" />
              {{ isEn ? 'Review workbench' : '审核工作台' }}
            </span>
            <h1>{{ isEn ? 'Handle drafts with less friction' : '把重点放在审核，而不是疲于找信息' }}</h1>
            <p>
              {{ isEn
                ? 'Monitor mailbox status, focus on the drafts that need attention, and keep every outbound reply in a safe draft-only workflow.'
                : '在更轻、更清爽的界面里查看邮箱状态、处理待审核草稿，并保持全部回复先生成草稿再人工发送。' }}
            </p>
          </div>

          <div class="page-actions">
            <span class="pill-chip pill-chip--mint">
              <ShieldCheck class="w-4 h-4" />
              {{ isEn ? 'Draft-only policy' : '草稿优先策略' }}
            </span>
            <span class="pill-chip pill-chip--soft">
              <Server class="w-4 h-4" />
              {{ authStore.providerName || 'Mock' }}
            </span>
            <button class="primary-action" @click="emailStore.fetchNewEmails()" :disabled="emailStore.fetching">
              <RefreshCw :class="['w-4 h-4', emailStore.fetching ? 'animate-spin' : '']" />
              {{ t('actions.fetch') }}
            </button>
          </div>
        </div>
      </section>

      <section class="grid-kpis">
        <StatCard :title="isEn ? 'New emails' : '新邮件'" :value="stats?.total || 0" icon="Mail" color="blue" />
        <StatCard :title="isEn ? 'Drafts pending review' : '待审核草稿'" :value="stats?.draft_ready || 0" icon="FileText" color="green" />
        <StatCard :title="isEn ? 'Needs attention' : '需要关注'" :value="needsAttentionCount" icon="ShieldAlert" color="amber" />
        <StatCard :title="isEn ? 'Send failures' : '发送失败'" :value="stats?.send_failed || 0" icon="AlertCircle" color="red" />
      </section>

      <section class="soft-grid">
        <div class="stack-grid">
          <article class="soft-panel">
            <div class="soft-panel__header">
              <div class="soft-panel__title">
                <h2>{{ isEn ? 'Pending draft review' : '待审核队列' }}</h2>
                <p>{{ isEn ? 'Open the items that are most likely to need action first.' : '优先处理最需要人工动作的草稿。' }}</p>
              </div>
              <router-link to="/emails" class="pill-chip">{{ t('actions.view') }}</router-link>
            </div>
            <div class="soft-panel__body">
              <div v-if="pendingEmails.length" class="queue-list">
                <div v-for="email in pendingEmails" :key="email.id" class="queue-item">
                  <div class="queue-item__meta min-w-0">
                    <div class="flex items-center gap-2 flex-wrap">
                      <strong class="truncate">{{ email.subject || '(No Subject)' }}</strong>
                      <StatusBadge :status="email.status" size="sm" />
                    </div>
                    <p class="truncate">{{ email.sender }} · {{ t(`category.${email.category}`) || email.category }}</p>
                  </div>
                  <div class="queue-item__aux">
                    <div>{{ formatDate(email.received_at) }}</div>
                    <button class="secondary-action mt-2" @click="router.push(`/emails/${email.id}`)">{{ isEn ? 'Review' : '审核' }}</button>
                  </div>
                </div>
              </div>
              <div v-else class="empty-card">
                <CheckCircle class="w-10 h-10 mx-auto mb-3 text-emerald-400" />
                <div>{{ isEn ? 'No drafts are waiting right now.' : '当前没有待审核草稿。' }}</div>
              </div>
            </div>
          </article>

          <article class="soft-panel">
            <div class="soft-panel__header">
              <div class="soft-panel__title">
                <h2>{{ isEn ? 'Recent activity' : '最近动态' }}</h2>
                <p>{{ isEn ? 'A lighter snapshot of what the workspace has processed lately.' : '最近拉取、生成和处理的事项一目了然。' }}</p>
              </div>
            </div>
            <div class="soft-panel__body">
              <div v-if="recentEmails.length" class="activity-list">
                <div v-for="email in recentEmails" :key="email.id" class="activity-item">
                  <div class="activity-item__meta min-w-0">
                    <strong class="truncate">{{ email.sender }}</strong>
                    <p class="truncate">{{ email.subject }}</p>
                  </div>
                  <div class="activity-item__aux">
                    <StatusBadge :status="email.status" size="sm" />
                    <div class="mt-2">{{ formatDate(email.received_at) }}</div>
                  </div>
                </div>
              </div>
              <div v-else class="empty-card">{{ t('emailList.noData') }}</div>
            </div>
          </article>
        </div>

        <div class="stack-grid">
          <article class="soft-panel">
            <div class="soft-panel__header">
              <div class="soft-panel__title">
                <h3>{{ isEn ? 'Needs attention' : '重点关注' }}</h3>
                <p>{{ isEn ? 'Things worth checking before you send anything out.' : '发送前值得优先看一眼的事项。' }}</p>
              </div>
            </div>
            <div class="soft-panel__body">
              <div class="info-list">
                <div class="info-item">
                  <div class="info-item__meta">
                    <strong>{{ isEn ? 'Send failures' : '发送失败' }}</strong>
                    <p>{{ isEn ? 'Drafts that need a retry or fix.' : '需要修正或重新发送的草稿。' }}</p>
                  </div>
                  <div class="info-item__aux">{{ stats?.send_failed || 0 }}</div>
                </div>
                <div class="info-item">
                  <div class="info-item__meta">
                    <strong>{{ isEn ? 'Attachment-rich emails' : '附件较多邮件' }}</strong>
                    <p>{{ isEn ? 'Helpful when manual review needs more context.' : '通常需要更多人工判断。' }}</p>
                  </div>
                  <div class="info-item__aux">{{ attachmentHeavyCount }}</div>
                </div>
                <div class="info-item">
                  <div class="info-item__meta">
                    <strong>{{ isEn ? 'Operational exceptions' : '异常工单' }}</strong>
                    <p>{{ isEn ? 'Shipping exceptions and special cases.' : '运输异常或需要升级处理的事项。' }}</p>
                  </div>
                  <div class="info-item__aux">{{ exceptionCount }}</div>
                </div>
              </div>
            </div>
          </article>

          <article class="soft-panel">
            <div class="soft-panel__header">
              <div class="soft-panel__title">
                <h3>{{ isEn ? 'System health' : '系统健康度' }}</h3>
                <p>{{ isEn ? 'Simple signals, no heavy dashboards required.' : '只保留最必要的运行信号。' }}</p>
              </div>
            </div>
            <div class="soft-panel__body">
              <div class="info-list">
                <div class="info-item">
                  <div class="info-item__meta">
                    <strong>{{ isEn ? 'Workspace mode' : '当前模式' }}</strong>
                    <p>{{ isEn ? 'All outbound replies require manual approval.' : '所有外发回复都需要人工确认。' }}</p>
                  </div>
                  <div class="info-item__aux">{{ authStore.demoMode ? 'Demo' : 'Live' }}</div>
                </div>
                <div class="info-item">
                  <div class="info-item__meta">
                    <strong>{{ isEn ? 'Mailbox provider' : '邮箱连接' }}</strong>
                    <p>{{ isEn ? 'Current mailbox integration source.' : '当前使用的邮箱接入来源。' }}</p>
                  </div>
                  <div class="info-item__aux">{{ authStore.providerName || 'Mock' }}</div>
                </div>
                <div class="info-item">
                  <div class="info-item__meta">
                    <strong>{{ isEn ? 'Total processed' : '累计处理' }}</strong>
                    <p>{{ isEn ? 'All emails currently indexed in the workspace.' : '当前工作区内累计处理的邮件数量。' }}</p>
                  </div>
                  <div class="info-item__aux">{{ stats?.total || 0 }}</div>
                </div>
              </div>
            </div>
          </article>

          <article class="soft-panel">
            <div class="soft-panel__header">
              <div class="soft-panel__title">
                <h3>{{ isEn ? 'Category snapshot' : '分类概览' }}</h3>
                <p>{{ isEn ? 'A light summary without turning the page into a chart wall.' : '保留轻量摘要，不再堆满厚重图表。' }}</p>
              </div>
            </div>
            <div class="soft-panel__body">
              <div class="info-list">
                <div v-for="item in categoryData.slice(0, 5)" :key="item.category" class="info-item">
                  <div class="info-item__meta">
                    <div class="flex items-center gap-2">
                      <div class="w-3 h-3 rounded-full shrink-0" :style="{ backgroundColor: getCategoryColor(item.category) }"></div>
                      <strong>{{ t(`category.${item.category}`) || item.category }}</strong>
                    </div>
                  </div>
                  <div class="info-item__aux">{{ item.cnt }}</div>
                </div>
              </div>
            </div>
          </article>
        </div>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { AlertCircle, CheckCircle, RefreshCw, Server, ShieldCheck, Sparkles } from 'lucide-vue-next'
import { useAuthStore } from '../stores/auth'
import { useEmailStore } from '../stores/email'
import { useI18n } from '../composables/useI18n'
import StatusBadge from '../components/StatusBadge.vue'
import StatCard from '../components/StatCard.vue'

const authStore = useAuthStore()
const emailStore = useEmailStore()
const router = useRouter()
const { t, isEn } = useI18n()

const stats = computed(() => emailStore.stats)

const recentEmails = computed(() => emailStore.emails.slice(0, 4))
const pendingEmails = computed(() => emailStore.emails.filter(e => ['draft_ready', 'pending_review', 'send_failed'].includes(e.status)).slice(0, 5))
const categoryData = computed(() => stats.value?.categories || [])
const attachmentHeavyCount = computed(() => emailStore.emails.filter(e => (e.attachment_count || 0) > 0).length)
const exceptionCount = computed(() => emailStore.emails.filter(e => ['shipping_exception', 'order_cancellation'].includes(e.category)).length)
const needsAttentionCount = computed(() => (stats.value?.send_failed || 0) + exceptionCount.value)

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
  return d.toLocaleDateString(isEn.value ? 'en-US' : 'zh-CN', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
}

onMounted(async () => {
  await Promise.all([emailStore.loadEmails(), emailStore.loadStats()])
})
</script>
