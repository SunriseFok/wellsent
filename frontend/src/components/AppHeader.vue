<template>
  <header class="app-header">
    <div class="app-header__inner">
      <div class="app-header__left">
        <button class="brand" @click="router.push('/overview')">
          <span class="brand__mark brand__mark--sample" aria-hidden="true">
            <span class="brand__mark-ring"></span>
            <span class="brand__mark-core"></span>
          </span>
          <span class="brand__text">
            <small>Browser-only PWA Demo</small>
            <strong>AI Email Review</strong>
          </span>
        </button>

        <nav class="top-nav hidden md:flex">
          <router-link
            v-for="item in navItems"
            :key="item.path"
            :to="item.path"
            class="top-nav__link"
            :class="{ 'top-nav__link--active': isActive(item.path) }"
          >
            <component :is="item.icon" class="w-4 h-4" />
            <span>{{ item.label }}</span>
          </router-link>
        </nav>
      </div>

      <div class="app-header__right">
        <span class="toolbar-chip toolbar-chip--policy hidden lg:inline-flex">
          <ShieldCheck class="w-4 h-4" />
          <span>{{ isZh ? '草稿优先' : 'Draft-only' }}</span>
        </span>

        <button class="toolbar-chip" @click="toggleLang">
          <Globe class="w-4 h-4" />
          <span>{{ isZh ? '中' : 'EN' }}</span>
        </button>

        <div v-if="authStore.providerName" class="toolbar-chip toolbar-chip--status" :class="authStore.demoMode ? 'toolbar-chip--demo' : 'toolbar-chip--live'">
          <Server class="w-4 h-4" />
          <span>{{ authStore.providerName }}</span>
        </div>

        <button class="user-chip" @click="handleLogout" :title="t('nav.logout')">
          <span class="user-chip__avatar" :class="authStore.demoMode ? 'user-chip__avatar--demo' : 'user-chip__avatar--live'">
            {{ authStore.user?.name?.charAt(0)?.toUpperCase() || 'U' }}
          </span>
          <span class="hidden md:flex flex-col items-start leading-tight">
            <strong>{{ authStore.user?.name }}</strong>
            <small>{{ authStore.demoMode ? 'Demo workspace' : 'Live workspace' }}</small>
          </span>
          <LogOut class="w-4 h-4 text-slate-500" />
        </button>
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { LayoutDashboard, LogOut, Inbox, BarChart3, Settings, Globe, Server, ShieldCheck } from 'lucide-vue-next'
import { useAuthStore } from '../stores/auth'
import { useI18n } from '../composables/useI18n'

const authStore = useAuthStore()
const route = useRoute()
const router = useRouter()
const { t, toggleLang, isZh } = useI18n()

const navItems = computed(() => [
  { path: '/overview', label: t('nav.overview'), icon: BarChart3 },
  { path: '/emails', label: t('nav.emails'), icon: Inbox },
  { path: '/dashboard', label: t('nav.dashboard'), icon: LayoutDashboard },
  { path: '/settings', label: t('nav.settings'), icon: Settings },
])

function isActive(path: string) {
  return route.path === path || route.path.startsWith(path + '/')
}

async function handleLogout() {
  await authStore.logout()
  router.push('/login')
}
</script>
