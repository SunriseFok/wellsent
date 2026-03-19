<template>
  <div class="min-h-screen flex items-center justify-center p-4" style="background: radial-gradient(circle at top left, rgba(167,243,208,0.35), transparent 28%), radial-gradient(circle at top right, rgba(191,219,254,0.35), transparent 26%), linear-gradient(180deg, #f7fffd 0%, #f8fbff 100%);">
    <div class="w-full max-w-5xl grid lg:grid-cols-[1.1fr_0.9fr] gap-6 items-stretch">
      <section class="page-hero min-h-[560px] flex flex-col justify-between">
        <div>
          <span class="page-hero__eyebrow">
            <Sparkles class="w-4 h-4" />
            {{ t('app.tagline') }}
          </span>
          <h1>{{ isEn ? 'A cleaner way to review every outbound reply' : '让邮件审核工作更轻一点，也更稳一点' }}</h1>
          <p>
            {{ isEn
              ? 'Connect a mailbox, let AI prepare the draft, and keep every send action inside a calm human-in-the-loop workspace.'
              : '接入邮箱，让 AI 先准备草稿，再由人工在清爽的工作台里确认发送。' }}
          </p>
        </div>

        <div class="grid md:grid-cols-3 gap-4">
          <div class="soft-panel">
            <div class="soft-panel__body">
              <div class="flex items-start gap-3">
                <div class="w-10 h-10 rounded-2xl bg-blue-100 flex items-center justify-center"><Zap class="w-5 h-5 text-blue-600" /></div>
                <div>
                  <strong>{{ t('login.feature1') }}</strong>
                  <p class="helper-note mt-2">{{ isEn ? 'Spot the right business intent quickly.' : '更快识别业务意图。' }}</p>
                </div>
              </div>
            </div>
          </div>
          <div class="soft-panel">
            <div class="soft-panel__body">
              <div class="flex items-start gap-3">
                <div class="w-10 h-10 rounded-2xl bg-emerald-100 flex items-center justify-center"><MessageSquare class="w-5 h-5 text-emerald-600" /></div>
                <div>
                  <strong>{{ t('login.feature2') }}</strong>
                  <p class="helper-note mt-2">{{ isEn ? 'Start from a polished draft instead of a blank box.' : '从可编辑草稿开始，而不是从空白输入框开始。' }}</p>
                </div>
              </div>
            </div>
          </div>
          <div class="soft-panel">
            <div class="soft-panel__body">
              <div class="flex items-start gap-3">
                <div class="w-10 h-10 rounded-2xl bg-amber-100 flex items-center justify-center"><Shield class="w-5 h-5 text-amber-600" /></div>
                <div>
                  <strong>{{ t('login.feature3') }}</strong>
                  <p class="helper-note mt-2">{{ isEn ? 'Manual approval keeps outbound communication safe.' : '人工确认让外发沟通更安全。' }}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section class="soft-panel p-2">
        <div class="soft-panel__body !p-6">
          <div class="flex items-center justify-between gap-3 mb-6">
            <div>
              <p class="text-xs uppercase tracking-[0.24em] text-slate-400 mb-2">{{ t('app.tagline') }}</p>
              <h2 class="text-2xl font-bold text-slate-900">{{ t('app.name') }}</h2>
            </div>
            <div class="inline-flex bg-slate-100 rounded-full p-1">
              <button class="px-4 py-1.5 rounded-full text-sm font-medium transition-all" :class="isZh ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500'" @click="setLang('zh')">中文</button>
              <button class="px-4 py-1.5 rounded-full text-sm font-medium transition-all" :class="isEn ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500'" @click="setLang('en')">English</button>
            </div>
          </div>

          <div class="soft-panel mb-5">
            <div class="soft-panel__body">
              <div class="info-list">
                <div class="info-item">
                  <div class="info-item__meta"><strong>{{ t('login.provider') }}</strong><p>{{ isEn ? 'Current mailbox integration mode' : '当前邮箱接入方式' }}</p></div>
                  <div class="info-item__aux">{{ providerDisplayName }}</div>
                </div>
                <div class="info-item">
                  <div class="info-item__meta"><strong>{{ t('login.mode') }}</strong><p>{{ isEn ? 'Drafts are always reviewed before sending.' : '所有回复先生成草稿，再人工发送。' }}</p></div>
                  <div class="info-item__aux">{{ authStore.demoMode ? t('login.demoMode') : t('login.liveMode') }}</div>
                </div>
              </div>
            </div>
          </div>

          <div class="space-y-3">
            <button
              v-if="authStore.demoMode || !authStore.requiresAuth"
              class="primary-action w-full justify-center h-12"
              @click="handleLogin"
            >
              <Sparkles class="w-5 h-5" />
              {{ t('login.enterDemo') }}
            </button>

            <button
              v-else-if="authStore.settings?.features?.microsoft_auth"
              class="secondary-action w-full justify-center h-12"
              @click="handleLogin"
            >
              <svg class="w-5 h-5" viewBox="0 0 21 21">
                <path fill="#f25022" d="M1 1h9v9H1z" />
                <path fill="#00a4ef" d="M1 11h9v9H1z" />
                <path fill="#7fba00" d="M11 1h9v9h-9z" />
                <path fill="#ffb900" d="M11 11h9v9h-9z" />
              </svg>
              {{ t('login.signInWithMicrosoft') }}
            </button>

            <div v-else class="soft-panel">
              <div class="soft-panel__body text-center text-rose-600">
                {{ t('login.noAuthAvailable') || 'No authentication method configured' }}
              </div>
            </div>
          </div>

          <p class="text-center text-xs text-slate-400 mt-6">AI Email Review Workspace v1.1</p>
        </div>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { Zap, Shield, Sparkles, MessageSquare } from 'lucide-vue-next'
import { useAuthStore } from '../stores/auth'
import { useI18n } from '../composables/useI18n'

const authStore = useAuthStore()
const router = useRouter()
const { t, setLang, isZh, isEn, initLang } = useI18n()

const providerDisplayName = computed(() => {
  if (!authStore.settings) return '-'
  const provider = authStore.settings.provider
  if (provider === 'mock') return 'Mock (Demo)'
  if (provider === 'imap_smtp') return 'IMAP/SMTP'
  if (provider === 'microsoft') return 'Microsoft 365'
  return provider
})

async function handleLogin() {
  await authStore.login()
  if (authStore.isLoggedIn) {
    router.push('/overview')
  }
}

onMounted(async () => {
  initLang()
  if (!authStore.settings) {
    await authStore.loadSettings()
  }
  if (authStore.isLoggedIn) {
    router.push('/overview')
  }
})
</script>
