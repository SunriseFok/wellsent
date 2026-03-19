<template>
  <span
    class="status-badge"
    :class="[badgeClass, sizeClass]"
  >
    {{ label }}
  </span>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from '../composables/useI18n'

const props = defineProps<{
  status: string
  size?: 'sm' | 'md'
}>()

const { t, isEn } = useI18n()

const sizeClass = computed(() => {
  return props.size === 'sm' ? 'status-badge--sm' : 'status-badge--md'
})

const badgeClass = computed(() => {
  const map: Record<string, string> = {
    draft_ready: 'status-badge--draft',
    pending_review: 'status-badge--draft',
    sent: 'status-badge--sent',
    approved: 'status-badge--sent',
    rejected: 'status-badge--rejected',
    send_failed: 'status-badge--failed',
    ignored_no_reply: 'status-badge--muted',
  }
  return map[props.status] || 'status-badge--muted'
})

const label = computed(() => {
  const key = props.status.replace(/_([a-z])/g, (_, letter) => letter.toUpperCase())
  return isEn.value ? t(`status.${key}En`) : t(`status.${props.status}`)
})
</script>
