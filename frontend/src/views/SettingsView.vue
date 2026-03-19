<template>
  <div class="settings-shell pt-16 min-h-screen">
    <section class="wizard-hero">
      <div class="wizard-hero__bg"></div>
      <div class="max-w-7xl mx-auto px-6 py-8 lg:py-10 relative z-10">
        <div class="hero-panel">
          <div class="hero-copy">
            <div class="eyebrow">
              <Sparkles class="w-4 h-4" />
              Email Setup Wizard
            </div>
            <h1>Email Setup Wizard</h1>
            <p>
              No <code>.env</code> editing required. Pick a mailbox template, enter the account and app password, run the connection checks, and switch the workspace into a ready-to-run state.
            </p>
            <div class="hero-actions">
              <button class="hero-btn hero-btn--primary" :disabled="saving" @click="handleSave">
                <Loader2 v-if="saving" class="w-4 h-4 animate-spin" />
                <Save v-else class="w-4 h-4" />
                Save & Enable
              </button>
              <button class="hero-btn hero-btn--ghost" :disabled="testingImap" @click="handleTestImap">
                <Loader2 v-if="testingImap" class="w-4 h-4 animate-spin" />
                <PlugZap v-else class="w-4 h-4" />
                Test Inbox
              </button>
            </div>
          </div>

          <div class="hero-status-card">
            <div class="status-pill" :class="statusBadgeClass(status.health)">
              <component :is="status.health === 'error' ? AlertTriangle : status.health === 'healthy' ? ShieldCheck : ServerCog" class="w-4 h-4" />
              {{ status.health_message || 'Waiting for setup' }}
            </div>
            <div class="hero-kpis">
              <div class="hero-kpi">
                <span>Current mode</span>
                <strong>{{ status.mode || 'demo' }}</strong>
              </div>
              <div class="hero-kpi">
                <span>Current provider</span>
                <strong>{{ status.current_provider || 'mock' }}</strong>
              </div>
              <div class="hero-kpi">
                <span>Mailbox</span>
                <strong>{{ status.imap_username || 'No mailbox selected' }}</strong>
              </div>
            </div>
            <div class="hero-hint">
              <BadgeInfo class="w-4 h-4" />
              Recommended flow: choose a template → enter the account and app password → run the checks → save and enable
            </div>
          </div>
        </div>

        <div class="hero-stats-grid">
          <article class="metric-card">
            <div class="metric-card__icon metric-card__icon--blue">
              <Server class="w-5 h-5" />
            </div>
            <div>
              <p>Connection health</p>
              <strong>{{ healthLabel }}</strong>
            </div>
          </article>
          <article class="metric-card">
            <div class="metric-card__icon metric-card__icon--green">
              <Inbox class="w-5 h-5" />
            </div>
            <div>
              <p>Last fetch</p>
              <strong>{{ formatTime(status.last_fetch_time) }}</strong>
            </div>
          </article>
          <article class="metric-card">
            <div class="metric-card__icon metric-card__icon--purple">
              <Send class="w-5 h-5" />
            </div>
            <div>
              <p>Last send</p>
              <strong>{{ formatTime(status.last_send_time) }}</strong>
            </div>
          </article>
          <article class="metric-card">
            <div class="metric-card__icon metric-card__icon--amber">
              <FolderOpen class="w-5 h-5" />
            </div>
            <div>
              <p>Mailbox folder</p>
              <strong>{{ status.imap_folder || 'INBOX' }}</strong>
            </div>
          </article>
        </div>
      </div>
    </section>

    <section class="max-w-7xl mx-auto px-6 pb-10 lg:pb-14 -mt-6 relative z-20">
      <div v-if="flash.message" class="flash-banner" :class="flash.type === 'success' ? 'flash-banner--success' : 'flash-banner--error'">
        <component :is="flash.type === 'success' ? CheckCircle2 : AlertTriangle" class="w-4 h-4 shrink-0" />
        <span>{{ flash.message }}</span>
      </div>

      <div class="wizard-layout">
        <div class="wizard-main">
          <section class="surface-card">
            <div class="section-heading">
              <div>
                <span class="section-kicker">STEP 1</span>
                <h2>Choose a mailbox template</h2>
                <p>Start with the closest mailbox profile. The system will prefill the recommended host, port, and security settings.</p>
              </div>
              <div class="section-meta">
                <span>{{ Object.keys(templates).length }} templates</span>
              </div>
            </div>

            <div class="template-grid">
              <button
                v-for="(option, key) in templates"
                :key="key"
                type="button"
                class="template-card"
                :class="{ 'template-card--active': form.email_type === key }"
                @click="form.email_type = key"
              >
                <div class="template-card__top">
                  <div class="template-card__icon">
                    <Mail class="w-4 h-4" />
                  </div>
                  <span class="template-card__tag">Recommended</span>
                </div>
                <strong>{{ option.label }}</strong>
                <p>{{ option.imap_host }} · {{ option.smtp_host }}</p>
              </button>
            </div>
          </section>

          <section class="surface-card">
            <div class="section-heading">
              <div>
                <span class="section-kicker">STEP 2</span>
                <h2>Enter access details</h2>
                <p>Fill in the values an operator will actually manage. Use an app password whenever possible instead of the mailbox login password.</p>
              </div>
              <div class="mode-switch" role="tablist" aria-label="Runtime mode switch">
                <button type="button" class="mode-switch__item" :class="{ 'mode-switch__item--active': modeValue === 'demo' }" @click="modeValue = 'demo'">
                  Demo
                </button>
                <button type="button" class="mode-switch__item" :class="{ 'mode-switch__item--active': modeValue === 'live' }" @click="modeValue = 'live'">
                  Live
                </button>
              </div>
            </div>

            <div class="form-grid">
              <label class="field field--span-2">
                <span class="field__label">Mailbox account</span>
                <input v-model="form.imap_username" type="email" autocomplete="off" placeholder="service@example.com" />
                <small>Use a dedicated service mailbox when possible so permissions and audit trails stay clean.</small>
              </label>

              <label class="field field--span-2">
                <span class="field__label">App password / authorization code</span>
                <input v-model="form.imap_password" type="password" autocomplete="new-password" placeholder="Enter the app password instead of the standard login password" />
                <small>Most enterprise mailboxes work better with an app password or application-specific password.</small>
              </label>

              <label class="field field--span-2">
                <span class="field__label">Sender display name</span>
                <input v-model="form.mail_from_name" type="text" placeholder="Customer Service" />
              </label>
            </div>
          </section>

          <section class="surface-card">
            <div class="section-heading">
              <div>
                <span class="section-kicker">STEP 3</span>
                <h2>Advanced server settings</h2>
                <p>Override the template defaults here when you need to support a non-standard enterprise mailbox.</p>
              </div>
            </div>

            <div class="server-grid">
              <label class="field">
                <span class="field__label">IMAP Host</span>
                <input v-model="form.imap_host" type="text" placeholder="imap.example.com" />
              </label>
              <label class="field field--compact">
                <span class="field__label">IMAP Port</span>
                <input v-model.number="form.imap_port" type="number" />
              </label>
              <label class="field">
                <span class="field__label">SMTP Host</span>
                <input v-model="form.smtp_host" type="text" placeholder="smtp.example.com" />
              </label>
              <label class="field field--compact">
                <span class="field__label">SMTP Port</span>
                <input v-model.number="form.smtp_port" type="number" />
              </label>
              <label class="field field--span-2">
                <span class="field__label">Mailbox folder</span>
                <input v-model="form.imap_folder" type="text" placeholder="INBOX" />
              </label>
            </div>

            <div class="toggle-grid">
              <label class="toggle-card">
                <input v-model="form.imap_use_ssl" type="checkbox" />
                <div>
                  <strong>IMAP SSL</strong>
                  <p>Use a secure connection when reading mail</p>
                </div>
              </label>
              <label class="toggle-card">
                <input v-model="form.smtp_use_tls" type="checkbox" />
                <div>
                  <strong>SMTP TLS</strong>
                  <p>Use TLS encryption when sending mail</p>
                </div>
              </label>
              <label class="toggle-card">
                <input v-model="form.smtp_use_ssl" type="checkbox" />
                <div>
                  <strong>SMTP SSL</strong>
                  <p>Some mailbox providers require direct SSL connections</p>
                </div>
              </label>
              <label class="toggle-card">
                <input v-model="sameCredentials" type="checkbox" />
                <div>
                  <strong>Reuse the same SMTP credentials</strong>
                  <p>Keep the SMTP account aligned with the IMAP account</p>
                </div>
              </label>
            </div>
          </section>

          <section class="surface-card surface-card--accent">
            <div class="section-heading">
              <div>
                <span class="section-kicker">STEP 4</span>
                <h2>Validate and save</h2>
                <p>Test IMAP first, then test SMTP. Save & Enable after both checks pass.</p>
              </div>
            </div>

            <div class="action-strip">
              <button class="action-btn action-btn--secondary" :disabled="testingImap" @click="handleTestImap">
                <Loader2 v-if="testingImap" class="w-4 h-4 animate-spin" />
                <PlugZap v-else class="w-4 h-4" />
                Test IMAP connection
              </button>
              <button class="action-btn action-btn--secondary" :disabled="testingSmtp" @click="handleTestSmtp">
                <Loader2 v-if="testingSmtp" class="w-4 h-4 animate-spin" />
                <Send v-else class="w-4 h-4" />
                Test SMTP send
              </button>
              <button class="action-btn action-btn--primary" :disabled="saving" @click="handleSave">
                <Loader2 v-if="saving" class="w-4 h-4 animate-spin" />
                <Save v-else class="w-4 h-4" />
                Save configuration
              </button>
            </div>
          </section>
        </div>

        <aside class="wizard-side">
          <section class="side-card side-card--dark">
            <div class="side-card__header">
              <div>
                <span class="section-kicker section-kicker--light">SYSTEM SNAPSHOT</span>
                <h3>Current system status</h3>
              </div>
              <div class="live-dot" :class="status.health === 'healthy' ? 'live-dot--ok' : status.health === 'error' ? 'live-dot--error' : 'live-dot--idle'">
                <span></span>
              </div>
            </div>

            <div class="snapshot-list">
              <div class="snapshot-item">
                <span>Current provider</span>
                <strong>{{ status.current_provider || '-' }}</strong>
              </div>
              <div class="snapshot-item">
                <span>Demo / Live</span>
                <strong>{{ status.mode || '-' }}</strong>
              </div>
              <div class="snapshot-item">
                <span>Observed mailbox</span>
                <strong>{{ status.imap_username || '-' }}</strong>
              </div>
              <div class="snapshot-item">
                <span>Mailbox folder</span>
                <strong>{{ status.imap_folder || '-' }}</strong>
              </div>
            </div>
          </section>

          <section class="side-card">
            <div class="side-card__header">
              <div>
                <span class="section-kicker">RUNTIME</span>
                <h3>Recent activity</h3>
              </div>
            </div>

            <div class="timeline">
              <div class="timeline-item">
                <div class="timeline-item__icon timeline-item__icon--blue">
                  <Inbox class="w-4 h-4" />
                </div>
                <div>
                  <strong>Last fetch</strong>
                  <p>{{ formatTime(status.last_fetch_time) }}</p>
                  <small>{{ status.last_fetch_status || 'idle' }} · {{ status.last_fetch_message || 'Not run yet' }}</small>
                </div>
              </div>
              <div class="timeline-item">
                <div class="timeline-item__icon timeline-item__icon--purple">
                  <Send class="w-4 h-4" />
                </div>
                <div>
                  <strong>Last send</strong>
                  <p>{{ formatTime(status.last_send_time) }}</p>
                  <small>{{ status.last_send_status || 'idle' }} · {{ status.last_send_message || 'Not run yet' }}</small>
                </div>
              </div>
              <div class="timeline-item timeline-item--error">
                <div class="timeline-item__icon timeline-item__icon--red">
                  <AlertTriangle class="w-4 h-4" />
                </div>
                <div>
                  <strong>Latest error</strong>
                  <p class="break-words">{{ status.last_error || 'No error has been recorded' }}</p>
                </div>
              </div>
            </div>
          </section>

          <section class="side-card">
            <div class="side-card__header">
              <div>
                <span class="section-kicker">CHECKLIST</span>
                <h3>Recommended rollout sequence</h3>
              </div>
            </div>
            <ul class="checklist">
              <li><ChevronRight class="w-4 h-4" />Choose the closest mailbox template</li>
              <li><ChevronRight class="w-4 h-4" />Enter the service mailbox and app password</li>
              <li><ChevronRight class="w-4 h-4" />Test IMAP first, then test SMTP</li>
              <li><ChevronRight class="w-4 h-4" />Save and enable after the status looks healthy</li>
            </ul>
          </section>
        </aside>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue'
import {
  AlertTriangle,
  BadgeInfo,
  CheckCircle2,
  ChevronRight,
  FolderOpen,
  Inbox,
  Loader2,
  Mail,
  PlugZap,
  Save,
  Send,
  Server,
  ServerCog,
  ShieldCheck,
  Sparkles,
} from 'lucide-vue-next'
import { settingsApi } from '../api'
import { useAuthStore } from '../stores/auth'
import type { MailConfigForm, MailConfigResponse, MailRuntimeStatus, MailTemplateOption } from '../types'

const authStore = useAuthStore()

const form = reactive<MailConfigForm>({
  email_type: 'custom',
  mail_provider: 'imap_smtp',
  demo_mode: false,
  imap_host: '',
  imap_port: 993,
  imap_username: '',
  imap_password: '',
  imap_use_ssl: true,
  imap_folder: 'INBOX',
  smtp_host: '',
  smtp_port: 587,
  smtp_username: '',
  smtp_password: '',
  smtp_use_tls: true,
  smtp_use_ssl: false,
  mail_from_name: 'Customer Service',
})

const templates = ref<Record<string, MailTemplateOption>>({})
const status = reactive<MailRuntimeStatus>({
  current_provider: '',
  mode: 'demo',
  demo_mode: true,
  live_mode: false,
  imap_username: '',
  imap_folder: 'INBOX',
  mail_from_name: 'Customer Service',
  health: 'unconfigured',
  health_message: '',
  last_fetch_time: '',
  last_fetch_status: 'idle',
  last_fetch_message: '',
  last_send_time: '',
  last_send_status: 'idle',
  last_send_message: '',
  last_error: '',
})
const sameCredentials = ref(true)
const saving = ref(false)
const testingImap = ref(false)
const testingSmtp = ref(false)
const flash = reactive<{ type: 'success' | 'error'; message: string }>({ type: 'success', message: '' })

const modeValue = computed({
  get: () => (form.demo_mode ? 'demo' : 'live'),
  set: (value: string) => {
    form.demo_mode = value === 'demo'
    form.mail_provider = form.demo_mode ? 'mock' : 'imap_smtp'
  },
})

const healthLabel = computed(() => {
  if (status.health === 'healthy') return 'Healthy'
  if (status.health === 'error') return 'Needs attention'
  if (status.health === 'demo') return 'Demo mode'
  return 'Waiting for setup'
})

watch(() => form.email_type, (value) => {
  applyTemplate(value)
})

watch(() => form.imap_username, (value) => {
  if (sameCredentials.value) {
    form.smtp_username = value
  }
})

watch(() => form.imap_password, (value) => {
  if (sameCredentials.value) {
    form.smtp_password = value
  }
})

watch(sameCredentials, (value) => {
  if (value) {
    form.smtp_username = form.imap_username
    form.smtp_password = form.imap_password
  }
})

function assignForm(next: MailConfigForm) {
  Object.assign(form, next)
  sameCredentials.value = (!next.smtp_username || next.smtp_username === next.imap_username)
    && (!next.smtp_password || next.smtp_password === next.imap_password)
}

function assignStatus(next: MailRuntimeStatus) {
  Object.assign(status, next)
}

function applyTemplate(key: string) {
  const template = templates.value[key]
  if (!template) return
  form.imap_host = template.imap_host
  form.imap_port = template.imap_port
  form.imap_use_ssl = template.imap_use_ssl
  form.smtp_host = template.smtp_host
  form.smtp_port = template.smtp_port
  form.smtp_use_tls = template.smtp_use_tls
  form.smtp_use_ssl = template.smtp_use_ssl
}

async function loadWizard() {
  const { data } = await settingsApi.getMailConfig()
  hydrateFromResponse(data)
}

function hydrateFromResponse(data: MailConfigResponse) {
  templates.value = data.templates || {}
  assignForm(data.config)
  assignStatus(data.status)
}

function buildPayload() {
  return {
    ...form,
    mail_provider: form.demo_mode ? 'mock' : 'imap_smtp',
    smtp_username: sameCredentials.value ? form.imap_username : form.smtp_username,
    smtp_password: sameCredentials.value ? form.imap_password : form.smtp_password,
  }
}

function showFlash(type: 'success' | 'error', message: string) {
  flash.type = type
  flash.message = message
}

async function handleTestImap() {
  testingImap.value = true
  try {
    const { data } = await settingsApi.testImap(buildPayload())
    showFlash('success', data.message)
  } catch (error: any) {
    showFlash('error', error?.response?.data?.message || 'IMAP test failed')
  } finally {
    testingImap.value = false
  }
}

async function handleTestSmtp() {
  testingSmtp.value = true
  try {
    const { data } = await settingsApi.testSmtp(buildPayload())
    showFlash('success', data.message)
  } catch (error: any) {
    showFlash('error', error?.response?.data?.message || 'SMTP test failed')
  } finally {
    testingSmtp.value = false
  }
}

async function handleSave() {
  saving.value = true
  try {
    const { data } = await settingsApi.saveMailConfig(buildPayload())
    hydrateFromResponse(data)
    await authStore.loadSettings()
    showFlash('success', data.message || 'Mailbox configuration saved')
  } catch (error: any) {
    showFlash('error', error?.response?.data?.message || 'Save failed')
  } finally {
    saving.value = false
  }
}

function formatTime(value: string) {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleString()
}

function statusBadgeClass(health: string) {
  if (health === 'healthy') return 'status-pill--success'
  if (health === 'error') return 'status-pill--danger'
  if (health === 'demo') return 'status-pill--purple'
  return 'status-pill--warning'
}

onMounted(async () => {
  await loadWizard()
})
</script>

<style scoped>
.settings-shell {
  background:
    radial-gradient(circle at top left, rgba(59, 130, 246, 0.12), transparent 30%),
    linear-gradient(180deg, #f4f7fb 0%, #eef3f8 40%, #f8fafc 100%);
}
.wizard-hero {
  position: relative;
  overflow: hidden;
  padding-bottom: 3rem;
}
.wizard-hero__bg {
  position: absolute;
  inset: 0;
  background:
    radial-gradient(circle at 18% 12%, rgba(37, 99, 235, 0.22), transparent 24%),
    radial-gradient(circle at 82% 18%, rgba(99, 102, 241, 0.18), transparent 22%),
    linear-gradient(135deg, #0f172a 0%, #12263f 48%, #17345b 100%);
}
.hero-panel {
  display: grid;
  grid-template-columns: minmax(0, 1.5fr) minmax(300px, 0.9fr);
  gap: 1.5rem;
  align-items: stretch;
}
.hero-copy,
.hero-status-card {
  position: relative;
  border: 1px solid rgba(255, 255, 255, 0.1);
  background: rgba(255, 255, 255, 0.08);
  backdrop-filter: blur(16px);
  border-radius: 28px;
  padding: 2rem;
  color: #f8fafc;
  box-shadow: 0 20px 45px rgba(15, 23, 42, 0.24);
}
.eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 0.85rem;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.12);
  color: #dbeafe;
  font-size: 0.78rem;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  font-weight: 700;
}
.hero-copy h1 {
  margin-top: 1rem;
  font-size: clamp(2rem, 4vw, 3rem);
  font-weight: 800;
  line-height: 1.05;
}
.hero-copy p {
  margin-top: 1rem;
  max-width: 46rem;
  color: rgba(226, 232, 240, 0.92);
  font-size: 1rem;
  line-height: 1.8;
}
.hero-copy code {
  padding: 0.1rem 0.4rem;
  border-radius: 0.45rem;
  background: rgba(15, 23, 42, 0.35);
  color: #bfdbfe;
}
.hero-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.85rem;
  margin-top: 1.6rem;
}
.hero-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.55rem;
  border-radius: 999px;
  padding: 0.9rem 1.25rem;
  font-weight: 700;
  transition: transform 0.18s ease, box-shadow 0.18s ease, background 0.18s ease;
}
.hero-btn:hover:not(:disabled) { transform: translateY(-1px); }
.hero-btn:disabled { opacity: 0.65; cursor: not-allowed; }
.hero-btn--primary {
  background: linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%);
  color: #1d4ed8;
  box-shadow: 0 10px 24px rgba(59, 130, 246, 0.22);
}
.hero-btn--ghost {
  background: rgba(255, 255, 255, 0.08);
  color: #eff6ff;
  border: 1px solid rgba(255, 255, 255, 0.14);
}
.hero-status-card {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 1rem;
}
.status-pill {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  border-radius: 999px;
  padding: 0.55rem 0.9rem;
  width: fit-content;
  font-weight: 700;
  font-size: 0.875rem;
  border: 1px solid transparent;
}
.status-pill--success { background: rgba(34, 197, 94, 0.14); color: #bbf7d0; border-color: rgba(34, 197, 94, 0.26); }
.status-pill--danger { background: rgba(248, 113, 113, 0.14); color: #fecaca; border-color: rgba(248, 113, 113, 0.28); }
.status-pill--purple { background: rgba(168, 85, 247, 0.14); color: #e9d5ff; border-color: rgba(168, 85, 247, 0.28); }
.status-pill--warning { background: rgba(251, 191, 36, 0.14); color: #fde68a; border-color: rgba(251, 191, 36, 0.28); }
.hero-kpis { display: grid; gap: 0.9rem; }
.hero-kpi {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  padding-bottom: 0.75rem;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
}
.hero-kpi span { color: rgba(226, 232, 240, 0.74); font-size: 0.9rem; }
.hero-kpi strong { color: #fff; font-size: 0.96rem; max-width: 65%; text-align: right; word-break: break-word; }
.hero-hint { display: flex; align-items: center; gap: 0.55rem; color: rgba(226, 232, 240, 0.84); font-size: 0.88rem; }
.hero-stats-grid {
  margin-top: 1.5rem;
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 1rem;
}
.metric-card {
  display: flex;
  align-items: center;
  gap: 0.95rem;
  padding: 1rem 1.15rem;
  border-radius: 22px;
  background: rgba(255, 255, 255, 0.92);
  border: 1px solid rgba(255, 255, 255, 0.65);
  box-shadow: 0 14px 36px rgba(15, 23, 42, 0.08);
}
.metric-card__icon {
  width: 2.7rem;
  height: 2.7rem;
  border-radius: 16px;
  display: grid;
  place-items: center;
}
.metric-card__icon--blue { background: #dbeafe; color: #2563eb; }
.metric-card__icon--green { background: #dcfce7; color: #16a34a; }
.metric-card__icon--purple { background: #ede9fe; color: #7c3aed; }
.metric-card__icon--amber { background: #fef3c7; color: #d97706; }
.metric-card p { color: #64748b; font-size: 0.84rem; }
.metric-card strong { display: block; margin-top: 0.18rem; font-size: 0.98rem; color: #0f172a; }
.flash-banner {
  display: flex;
  align-items: center;
  gap: 0.7rem;
  margin-bottom: 1rem;
  border-radius: 18px;
  padding: 0.95rem 1rem;
  border: 1px solid transparent;
  box-shadow: 0 12px 30px rgba(15, 23, 42, 0.08);
}
.flash-banner--success { background: #f0fdf4; border-color: #bbf7d0; color: #166534; }
.flash-banner--error { background: #fef2f2; border-color: #fecaca; color: #b91c1c; }
.wizard-layout {
  display: grid;
  grid-template-columns: minmax(0, 1.65fr) minmax(300px, 0.85fr);
  gap: 1.25rem;
  align-items: start;
}
.wizard-main, .wizard-side { display: grid; gap: 1.25rem; }
.surface-card, .side-card {
  border-radius: 26px;
  background: rgba(255, 255, 255, 0.88);
  border: 1px solid rgba(226, 232, 240, 0.85);
  box-shadow: 0 20px 45px rgba(15, 23, 42, 0.06);
  backdrop-filter: blur(12px);
  padding: 1.5rem;
}
.surface-card--accent { background: linear-gradient(180deg, #ffffff 0%, #f8fbff 100%); }
.section-heading, .side-card__header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 1.25rem;
}
.section-kicker {
  display: inline-block;
  margin-bottom: 0.35rem;
  color: #3b82f6;
  font-size: 0.75rem;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}
.section-kicker--light { color: #93c5fd; }
.section-heading h2, .side-card__header h3 { font-size: 1.18rem; font-weight: 800; color: #0f172a; }
.side-card__header h3 { color: inherit; }
.section-heading p, .side-card__header p { margin-top: 0.3rem; color: #64748b; font-size: 0.93rem; line-height: 1.7; }
.section-meta {
  display: inline-flex;
  align-items: center;
  border-radius: 999px;
  background: #eff6ff;
  color: #2563eb;
  padding: 0.5rem 0.8rem;
  font-size: 0.8rem;
  font-weight: 700;
}
.template-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0.9rem;
}
.template-card {
  text-align: left;
  border-radius: 22px;
  padding: 1rem;
  border: 1px solid #dbe4f0;
  background: linear-gradient(180deg, #fff 0%, #f8fafc 100%);
  transition: transform 0.18s ease, box-shadow 0.18s ease, border-color 0.18s ease;
}
.template-card:hover { transform: translateY(-2px); box-shadow: 0 14px 28px rgba(15, 23, 42, 0.08); }
.template-card--active {
  border-color: #60a5fa;
  background: linear-gradient(180deg, #eff6ff 0%, #ffffff 100%);
  box-shadow: 0 18px 34px rgba(37, 99, 235, 0.12);
}
.template-card__top { display: flex; align-items: center; justify-content: space-between; margin-bottom: 0.9rem; }
.template-card__icon {
  width: 2rem; height: 2rem; border-radius: 12px; display: grid; place-items: center; background: #dbeafe; color: #2563eb;
}
.template-card__tag {
  font-size: 0.72rem; color: #2563eb; background: #eff6ff; padding: 0.22rem 0.48rem; border-radius: 999px; font-weight: 700;
}
.template-card strong { display: block; color: #0f172a; font-size: 0.98rem; }
.template-card p { margin-top: 0.42rem; color: #64748b; font-size: 0.85rem; line-height: 1.6; word-break: break-word; }
.mode-switch { display: inline-flex; border-radius: 999px; background: #f1f5f9; padding: 0.24rem; }
.mode-switch__item {
  min-width: 5.3rem; border-radius: 999px; padding: 0.55rem 0.95rem; font-weight: 700; color: #475569;
  transition: background 0.16s ease, color 0.16s ease, box-shadow 0.16s ease;
}
.mode-switch__item--active { background: #fff; color: #0f172a; box-shadow: 0 6px 18px rgba(15, 23, 42, 0.09); }
.form-grid, .server-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1rem;
}
.field { display: grid; gap: 0.48rem; }
.field--compact { max-width: 11rem; }
.field--span-2 { grid-column: span 2; }
.field__label { color: #0f172a; font-size: 0.88rem; font-weight: 700; }
.field input, .field select {
  height: 3.15rem;
  width: 100%;
  border-radius: 18px;
  border: 1px solid #dbe4f0;
  background: #fff;
  padding: 0 1rem;
  color: #0f172a;
  font-size: 0.95rem;
  transition: border-color 0.16s ease, box-shadow 0.16s ease;
}
.field input:focus, .field select:focus { border-color: #60a5fa; box-shadow: 0 0 0 4px rgba(96, 165, 250, 0.15); }
.field small { color: #64748b; font-size: 0.79rem; line-height: 1.6; }
.toggle-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.9rem;
  margin-top: 1rem;
}
.toggle-card {
  display: flex;
  align-items: flex-start;
  gap: 0.85rem;
  border-radius: 22px;
  border: 1px solid #dbe4f0;
  background: #fbfdff;
  padding: 1rem;
}
.toggle-card input { margin-top: 0.15rem; width: 1rem; height: 1rem; accent-color: #2563eb; }
.toggle-card strong { display: block; color: #0f172a; font-size: 0.92rem; }
.toggle-card p { margin-top: 0.22rem; color: #64748b; font-size: 0.82rem; line-height: 1.6; }
.action-strip { display: flex; flex-wrap: wrap; gap: 0.9rem; }
.action-btn {
  display: inline-flex; align-items: center; justify-content: center; gap: 0.6rem; min-height: 3.2rem; border-radius: 18px;
  padding: 0 1.2rem; font-weight: 800; transition: transform 0.18s ease, box-shadow 0.18s ease, background 0.18s ease;
}
.action-btn:hover:not(:disabled) { transform: translateY(-1px); }
.action-btn:disabled { opacity: 0.65; cursor: not-allowed; }
.action-btn--secondary { background: #fff; border: 1px solid #dbe4f0; color: #0f172a; }
.action-btn--primary { background: linear-gradient(135deg, #2563eb 0%, #3b82f6 100%); color: #fff; box-shadow: 0 12px 28px rgba(37, 99, 235, 0.24); }
.wizard-side { position: sticky; top: 5.5rem; }
.side-card--dark {
  background: linear-gradient(180deg, #0f172a 0%, #16233a 100%);
  color: #f8fafc;
  border-color: rgba(148, 163, 184, 0.18);
}
.snapshot-list { display: grid; gap: 0.95rem; }
.snapshot-item {
  display: flex; justify-content: space-between; gap: 1rem; padding-bottom: 0.85rem; border-bottom: 1px solid rgba(148, 163, 184, 0.14);
}
.snapshot-item span { color: rgba(226, 232, 240, 0.72); font-size: 0.86rem; }
.snapshot-item strong { text-align: right; max-width: 62%; font-size: 0.92rem; word-break: break-word; }
.live-dot { width: 0.9rem; height: 0.9rem; border-radius: 999px; display: grid; place-items: center; }
.live-dot span { width: 0.5rem; height: 0.5rem; border-radius: 999px; display: block; }
.live-dot--ok { background: rgba(34, 197, 94, 0.16); }
.live-dot--ok span { background: #22c55e; }
.live-dot--error { background: rgba(248, 113, 113, 0.18); }
.live-dot--error span { background: #ef4444; }
.live-dot--idle { background: rgba(148, 163, 184, 0.18); }
.live-dot--idle span { background: #94a3b8; }
.timeline { display: grid; gap: 1rem; }
.timeline-item {
  display: flex; gap: 0.85rem; padding: 1rem; border-radius: 20px; background: #f8fafc; border: 1px solid #e2e8f0;
}
.timeline-item__icon {
  width: 2.2rem; height: 2.2rem; border-radius: 14px; display: grid; place-items: center; flex-shrink: 0;
}
.timeline-item__icon--blue { background: #dbeafe; color: #2563eb; }
.timeline-item__icon--purple { background: #ede9fe; color: #7c3aed; }
.timeline-item__icon--red { background: #fee2e2; color: #dc2626; }
.timeline-item strong { display: block; color: #0f172a; }
.timeline-item p { margin-top: 0.25rem; color: #0f172a; font-weight: 600; }
.timeline-item small { display: block; margin-top: 0.3rem; color: #64748b; line-height: 1.6; }
.timeline-item--error p { color: #b91c1c; font-weight: 500; }
.checklist { display: grid; gap: 0.85rem; }
.checklist li {
  display: flex; align-items: center; gap: 0.65rem; border-radius: 18px; background: #f8fafc; padding: 0.9rem 1rem; color: #334155; font-weight: 600;
}
.checklist svg { color: #2563eb; flex-shrink: 0; }
@media (max-width: 1200px) {
  .hero-panel, .wizard-layout { grid-template-columns: 1fr; }
  .wizard-side { position: static; }
}
@media (max-width: 900px) {
  .hero-stats-grid, .template-grid, .toggle-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (max-width: 720px) {
  .hero-copy, .hero-status-card, .surface-card, .side-card { padding: 1.2rem; border-radius: 22px; }
  .hero-stats-grid, .template-grid, .form-grid, .server-grid, .toggle-grid { grid-template-columns: 1fr; }
  .field--span-2 { grid-column: span 1; }
  .field--compact { max-width: none; }
  .section-heading, .side-card__header { flex-direction: column; }
  .action-strip, .hero-actions { flex-direction: column; }
  .action-btn, .hero-btn { width: 100%; }
}
</style>
