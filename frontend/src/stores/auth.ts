import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { authApi, settingsApi } from '../api/index'
import type { AuthUser, SettingsResponse } from '../types/index'

const SESSION_KEY = 'ai-email-review-pwa-session'

function getSessionFlag() {
  return localStorage.getItem(SESSION_KEY) !== 'logged_out'
}

export const useAuthStore = defineStore('auth', () => {
  const user = ref<AuthUser | null>(null)
  const loading = ref(false)
  const checked = ref(false)
  const settings = ref<SettingsResponse | null>(null)
  const sessionActive = ref(getSessionFlag())

  const demoMode = computed(() => settings.value?.demo_mode || false)
  const providerName = computed(() => settings.value?.display_name || '')
  const requiresAuth = computed(() => settings.value?.requires_auth ?? false)

  const isLoggedIn = computed(() => {
    if (!sessionActive.value) return false
    if (demoMode.value) return true
    if (!requiresAuth.value) return true
    return !!user.value
  })

  async function loadSettings() {
    try {
      const res = await settingsApi.getSettings()
      settings.value = res.data
    } catch (e) {
      console.warn('Failed to load settings', e)
    }
  }

  async function checkAuth() {
    if (checked.value) return
    loading.value = true
    sessionActive.value = getSessionFlag()
    await loadSettings()

    if (!sessionActive.value) {
      user.value = null
      checked.value = true
      loading.value = false
      return
    }

    const res = await authApi.getStatus()
    if (res.data.authenticated) {
      user.value = res.data.user
    } else {
      user.value = null
    }
    checked.value = true
    loading.value = false
  }

  async function login() {
    sessionActive.value = true
    localStorage.setItem(SESSION_KEY, 'logged_in')
    const res = await authApi.getStatus()
    user.value = res.data.user
    checked.value = true
  }

  async function logout() {
    sessionActive.value = false
    localStorage.setItem(SESSION_KEY, 'logged_out')
    user.value = null
    checked.value = true
    await authApi.logout()
  }

  return {
    user,
    loading,
    checked,
    settings,
    demoMode,
    providerName,
    requiresAuth,
    isLoggedIn,
    loadSettings,
    checkAuth,
    login,
    logout,
  }
})
