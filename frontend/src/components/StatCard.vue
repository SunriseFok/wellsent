<template>
  <div class="soft-stat-card" :class="`soft-stat-card--${color}`">
    <div>
      <p class="soft-stat-card__label">{{ title }}</p>
      <p class="soft-stat-card__value">{{ value }}</p>
    </div>
    <div class="soft-stat-card__icon" :class="iconBgClass">
      <component :is="iconComponent" class="w-5 h-5" :class="iconColorClass" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { Mail, Zap, Clock, AlertCircle, CheckCircle, BarChart3, Users, FileText, ShieldAlert, Send, Activity } from 'lucide-vue-next'

const props = defineProps<{
  title: string
  value: string | number
  icon: string
  color: 'blue' | 'green' | 'amber' | 'red' | 'purple' | 'mint'
}>()

const iconComponent = computed(() => {
  const icons: Record<string, any> = {
    Mail,
    Zap,
    Clock,
    AlertCircle,
    CheckCircle,
    BarChart3,
    Users,
    FileText,
    ShieldAlert,
    Send,
    Activity,
  }
  return icons[props.icon] || BarChart3
})

const iconBgClass = computed(() => {
  const classes: Record<string, string> = {
    blue: 'bg-blue-100/80',
    green: 'bg-emerald-100/80',
    amber: 'bg-amber-100/80',
    red: 'bg-rose-100/80',
    purple: 'bg-violet-100/80',
    mint: 'bg-teal-100/80',
  }
  return classes[props.color] || 'bg-slate-100/80'
})

const iconColorClass = computed(() => {
  const classes: Record<string, string> = {
    blue: 'text-blue-600',
    green: 'text-emerald-600',
    amber: 'text-amber-600',
    red: 'text-rose-600',
    purple: 'text-violet-600',
    mint: 'text-teal-600',
  }
  return classes[props.color] || 'text-slate-600'
})
</script>
