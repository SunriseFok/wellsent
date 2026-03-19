<template>
  <div class="page-shell">
    <div class="page-container">
      <section class="page-hero">
        <div class="page-hero__row">
          <div>
            <span class="page-hero__eyebrow">
              <Inbox class="w-4 h-4" />
              {{ t('emailList.title') }}
            </span>
            <h1>{{ isEn ? 'A calmer inbox for review work' : '更轻盈的邮件工作台' }}</h1>
            <p>{{ t('emailList.subtitle') }}</p>
          </div>
          <div class="page-actions">
            <span class="pill-chip">{{ t('emailList.totalEmails', { count: emailStore.total }) }}</span>
            <button class="primary-action" @click="emailStore.fetchNewEmails()" :disabled="emailStore.fetching">
              <RefreshCw :class="['w-4 h-4', emailStore.fetching ? 'animate-spin' : '']" />
              {{ t('actions.fetch') }}
            </button>
          </div>
        </div>
      </section>

      <section class="soft-panel mb-5">
        <div class="soft-panel__body">
          <div class="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_200px_200px_auto] gap-3 items-center">
            <label class="input-shell">
              <Search class="w-4 h-4 text-slate-400" />
              <input v-model="searchText" type="text" :placeholder="t('emailList.searchPlaceholder')" @keyup.enter="applySearch" />
            </label>

            <label class="select-shell">
              <select v-model="categoryFilter" @change="applyFilters">
                <option value="">{{ t('emailList.allCategories') }}</option>
                <option v-for="cat in categories" :key="cat" :value="cat">{{ t(`category.${cat}`) }}</option>
              </select>
            </label>

            <label class="select-shell">
              <select v-model="statusFilter" @change="applyFilters">
                <option value="">{{ t('emailList.allStatus') }}</option>
                <option value="draft_ready">{{ t('status.draft_ready') }}</option>
                <option value="sent">{{ t('status.sent') }}</option>
                <option value="rejected">{{ t('status.rejected') }}</option>
                <option value="send_failed">{{ t('status.send_failed') }}</option>
                <option value="ignored_no_reply">{{ t('status.ignored_no_reply') }}</option>
              </select>
            </label>

            <div class="flex justify-end">
              <span v-if="authStore.providerName" class="pill-chip pill-chip--soft">{{ authStore.providerName }}</span>
            </div>
          </div>
        </div>
      </section>

      <section class="soft-panel">
        <div class="soft-panel__header">
          <div class="soft-panel__title">
            <h2>{{ isEn ? 'Mailbox queue' : '邮件队列' }}</h2>
            <p>{{ isEn ? 'Open any row to review the draft, attachments, and original email content.' : '点击任意一行查看草稿、附件与原始邮件。' }}</p>
          </div>
        </div>
        <div class="soft-panel__body" v-if="emailStore.loading">
          <div class="empty-card">
            <div class="w-12 h-12 border-4 border-blue-200 border-t-blue-500 rounded-full animate-spin mx-auto mb-4"></div>
            {{ t('actions.loading') }}
          </div>
        </div>
        <div class="soft-panel__body" v-else-if="emailStore.emails.length === 0">
          <div class="empty-card">
            <Inbox class="w-10 h-10 text-slate-300 mx-auto mb-4" />
            <div>{{ t('emailList.noData') }}</div>
          </div>
        </div>
        <div class="soft-panel__body--flush" v-else>
          <div class="overflow-x-auto px-4 pb-4">
            <table class="fresh-table min-w-[980px]">
              <thead>
                <tr>
                  <th>{{ t('emailList.sender') }}</th>
                  <th>{{ t('emailList.subject') }}</th>
                  <th>{{ t('emailList.category') }}</th>
                  <th>{{ isEn ? 'Attachments' : '附件' }}</th>
                  <th>{{ t('emailList.status') }}</th>
                  <th>{{ t('emailList.receivedAt') }}</th>
                  <th class="text-right">{{ t('emailList.action') }}</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="email in emailStore.emails" :key="email.id" class="cursor-pointer" @click="router.push(`/emails/${email.id}`)">
                  <td>
                    <div class="flex items-center gap-3 min-w-0">
                      <div class="w-10 h-10 rounded-full bg-gradient-to-br from-sky-100 to-indigo-100 flex items-center justify-center text-sky-700 font-bold shrink-0">
                        {{ email.sender?.charAt(0)?.toUpperCase() || '?' }}
                      </div>
                      <div class="min-w-0">
                        <div class="font-semibold truncate">{{ email.sender }}</div>
                        <div class="helper-note truncate">{{ email.message_id }}</div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <div class="min-w-0">
                      <div class="font-medium truncate">{{ email.subject || '(No Subject)' }}</div>
                      <div class="helper-note truncate">{{ email.body?.slice(0, 72) || '-' }}</div>
                    </div>
                  </td>
                  <td>
                    <span class="badge" :style="{ backgroundColor: `${getCategoryColor(email.category)}18`, color: getCategoryColor(email.category) }">
                      {{ t(`category.${email.category}`) || email.category }}
                    </span>
                  </td>
                  <td>
                    <span class="pill-chip">{{ email.attachment_count || 0 }}</span>
                  </td>
                  <td>
                    <StatusBadge :status="email.status" size="sm" />
                  </td>
                  <td>
                    <span class="helper-note">{{ formatDate(email.received_at) }}</span>
                  </td>
                  <td class="text-right">
                    <button class="secondary-action" @click.stop="router.push(`/emails/${email.id}`)">
                      {{ t('actions.view') }}
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <div v-if="emailStore.total > 0" class="mt-5 flex items-center justify-between gap-3 flex-wrap">
        <p class="helper-note">
          {{ isEn
            ? `Showing ${(currentPage - 1) * perPage + 1} - ${Math.min(currentPage * perPage, emailStore.total)} of ${emailStore.total}`
            : `显示 ${(currentPage - 1) * perPage + 1} - ${Math.min(currentPage * perPage, emailStore.total)} / ${emailStore.total}` }}
        </p>
        <div class="page-actions">
          <button class="secondary-action" :disabled="currentPage <= 1" @click="changePage(currentPage - 1)">{{ isEn ? 'Previous' : '上一页' }}</button>
          <button class="secondary-action" :disabled="currentPage * perPage >= emailStore.total" @click="changePage(currentPage + 1)">{{ isEn ? 'Next' : '下一页' }}</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { Inbox, RefreshCw, Search } from 'lucide-vue-next'
import { useAuthStore } from '../stores/auth'
import { useEmailStore } from '../stores/email'
import { useI18n } from '../composables/useI18n'
import StatusBadge from '../components/StatusBadge.vue'

const authStore = useAuthStore()
const emailStore = useEmailStore()
const router = useRouter()
const { t, isEn } = useI18n()

const searchText = ref('')
const categoryFilter = ref('')
const statusFilter = ref('')
const currentPage = ref(1)
const perPage = 20

const categories = [
  'pricing_inquiry',
  'order_cancellation',
  'order_tracking',
  'shipping_time',
  'shipping_exception',
  'billing_invoice',
  'non_business',
]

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
  return d.toLocaleDateString(isEn.value ? 'en-US' : 'zh-CN', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function applySearch() {
  emailStore.setFilter('search', searchText.value)
  emailStore.setFilter('page', 1)
  emailStore.loadEmails()
}

function applyFilters() {
  emailStore.setFilter('category', categoryFilter.value)
  emailStore.setFilter('status', statusFilter.value)
  emailStore.setFilter('page', 1)
  emailStore.loadEmails()
}

function changePage(page: number) {
  currentPage.value = page
  emailStore.setFilter('page', page)
  emailStore.loadEmails()
}

onMounted(() => {
  emailStore.loadEmails()
})
</script>
