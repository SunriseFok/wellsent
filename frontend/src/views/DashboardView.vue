<template>
  <div class="page-shell">
    <div class="page-container">
      <section class="page-hero">
        <div class="page-hero__row">
          <div>
            <span class="page-hero__eyebrow">
              <BarChart3 class="w-4 h-4" />
              {{ t('dashboard.title') }}
            </span>
            <h1>{{ isEn ? 'Analytics, without the heavy feeling' : '把分析做轻，把重点做清' }}</h1>
            <p>{{ t('dashboard.subtitle') }}</p>
          </div>
          <div class="page-actions">
            <span class="pill-chip pill-chip--soft">{{ isEn ? 'Draft-first workflow' : '草稿优先流程' }}</span>
            <button class="secondary-action" @click="emailStore.loadStats()">{{ t('actions.refresh') }}</button>
          </div>
        </div>
      </section>

      <div v-if="!stats" class="soft-panel">
        <div class="soft-panel__body">
          <div class="empty-card">
            <div class="w-12 h-12 border-4 border-blue-200 border-t-blue-500 rounded-full animate-spin mx-auto mb-4"></div>
            {{ t('actions.loading') }}
          </div>
        </div>
      </div>

      <template v-else>
        <section class="grid-kpis">
          <StatCard :title="t('dashboard.total')" :value="stats.total" icon="Mail" color="blue" />
          <StatCard :title="t('dashboard.draftReady')" :value="stats.draft_ready" icon="FileText" color="green" />
          <StatCard :title="t('dashboard.sent')" :value="stats.sent" icon="Send" color="mint" />
          <StatCard :title="isEn ? 'Needs attention' : '需要关注'" :value="stats.send_failed + stats.rejected" icon="ShieldAlert" color="amber" />
        </section>

        <section class="soft-grid">
          <div class="stack-grid">
            <article class="soft-panel">
              <div class="soft-panel__header">
                <div class="soft-panel__title">
                  <h3>{{ t('dashboard.categoryDist') }}</h3>
                  <p>{{ isEn ? 'How email demand is distributed across business intents.' : '看邮件需求主要集中在哪些业务分类。' }}</p>
                </div>
              </div>
              <div class="soft-panel__body">
                <v-chart :option="pieOption" style="height: 320px" autoresize />
              </div>
            </article>

            <article class="soft-panel">
              <div class="soft-panel__header">
                <div class="soft-panel__title">
                  <h3>{{ t('dashboard.categoryDist') }}</h3>
                  <p>{{ isEn ? 'A simple table view for quick reviews and executive conversations.' : '给评审和汇报都更友好的表格视图。' }}</p>
                </div>
              </div>
              <div class="soft-panel__body--flush">
                <div class="overflow-x-auto px-4 pb-4">
                  <table class="fresh-table min-w-[680px]">
                    <thead>
                      <tr>
                        <th>{{ t('emailList.category') }}</th>
                        <th>{{ isEn ? 'Count' : '数量' }}</th>
                        <th>{{ isEn ? 'Percentage' : '占比' }}</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr v-for="cat in stats.categories" :key="cat.category">
                        <td>
                          <div class="flex items-center gap-2">
                            <div class="w-3 h-3 rounded-full" :style="{ backgroundColor: getCategoryColor(cat.category) }"></div>
                            <span>{{ t(`category.${cat.category}`) || cat.category }}</span>
                          </div>
                        </td>
                        <td>{{ cat.cnt }}</td>
                        <td>{{ stats.total ? ((cat.cnt / stats.total) * 100).toFixed(1) : 0 }}%</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </article>
          </div>

          <div class="stack-grid">
            <article class="soft-panel">
              <div class="soft-panel__header">
                <div class="soft-panel__title">
                  <h3>{{ t('dashboard.dailyTrend') }}</h3>
                  <p>{{ isEn ? 'A compact look at handled versus pending work over time.' : '用更轻的方式看处理量和待办量走势。' }}</p>
                </div>
              </div>
              <div class="soft-panel__body">
                <v-chart :option="lineOption" style="height: 320px" autoresize />
              </div>
            </article>

            <article class="soft-panel">
              <div class="soft-panel__header">
                <div class="soft-panel__title">
                  <h3>{{ isEn ? 'Operational snapshot' : '运营快照' }}</h3>
                  <p>{{ isEn ? 'Simple metrics that matter for review teams.' : '更贴近审核团队的轻量指标。' }}</p>
                </div>
              </div>
              <div class="soft-panel__body">
                <div class="info-list">
                  <div class="info-item">
                    <div class="info-item__meta">
                      <strong>{{ t('dashboard.rejected') }}</strong>
                      <p>{{ isEn ? 'Items explicitly stopped during review.' : '人工审核阶段明确拒绝的事项。' }}</p>
                    </div>
                    <div class="info-item__aux">{{ stats.rejected }}</div>
                  </div>
                  <div class="info-item">
                    <div class="info-item__meta">
                      <strong>{{ t('dashboard.failed') }}</strong>
                      <p>{{ isEn ? 'Drafts that still need a send retry.' : '仍需要重新发送或修正的草稿。' }}</p>
                    </div>
                    <div class="info-item__aux">{{ stats.send_failed }}</div>
                  </div>
                  <div class="info-item">
                    <div class="info-item__meta">
                      <strong>{{ t('dashboard.ignored') }}</strong>
                      <p>{{ isEn ? 'Messages marked as non-business and ignored.' : '被判定为无需处理的非业务邮件。' }}</p>
                    </div>
                    <div class="info-item__aux">{{ stats.ignored_no_reply }}</div>
                  </div>
                </div>
              </div>
            </article>
          </div>
        </section>
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { BarChart3 } from 'lucide-vue-next'
import VChart from 'vue-echarts'
import { use } from 'echarts/core'
import { CanvasRenderer } from 'echarts/renderers'
import { PieChart as EPieChart, LineChart } from 'echarts/charts'
import { TooltipComponent, LegendComponent, GridComponent } from 'echarts/components'
import { useEmailStore } from '../stores/email'
import { useI18n } from '../composables/useI18n'
import StatCard from '../components/StatCard.vue'

use([CanvasRenderer, EPieChart, LineChart, TooltipComponent, LegendComponent, GridComponent])

const emailStore = useEmailStore()
const { t, isEn } = useI18n()

const stats = computed(() => emailStore.stats)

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

const pieOption = computed(() => {
  const s = stats.value
  if (!s) return {}
  return {
    tooltip: { trigger: 'item', formatter: '{b}: {c} ({d}%)' },
    legend: { bottom: 0, textStyle: { fontSize: 12, color: '#64748b' } },
    series: [{
      type: 'pie',
      radius: ['42%', '72%'],
      center: ['50%', '44%'],
      data: s.categories.map(c => ({
        name: t(`category.${c.category}`) || c.category,
        value: c.cnt,
        itemStyle: { color: getCategoryColor(c.category) },
      })),
      label: { show: false },
      emphasis: { itemStyle: { shadowBlur: 16, shadowOffsetX: 0, shadowColor: 'rgba(59,130,246,0.18)' } },
    }],
  }
})

const lineOption = computed(() => {
  const s = stats.value
  if (!s) return {}
  const days = s.daily.map(d => d.day.slice(5))
  return {
    tooltip: { trigger: 'axis' },
    legend: { data: [t('dashboard.handled'), t('dashboard.pending')], bottom: 0, textStyle: { color: '#64748b' } },
    grid: { left: 36, right: 16, top: 16, bottom: 50 },
    xAxis: { type: 'category', data: days, axisLabel: { fontSize: 11, color: '#94a3b8' }, axisLine: { lineStyle: { color: '#e2e8f0' } } },
    yAxis: { type: 'value', minInterval: 1, axisLabel: { color: '#94a3b8' }, splitLine: { lineStyle: { color: '#eef2f7' } } },
    series: [
      {
        name: t('dashboard.handled'),
        type: 'line',
        smooth: true,
        data: s.daily.map(d => d.handled),
        itemStyle: { color: '#10B981' },
        areaStyle: { color: 'rgba(16,185,129,0.08)' },
        lineStyle: { width: 2.5 },
      },
      {
        name: t('dashboard.pending'),
        type: 'line',
        smooth: true,
        data: s.daily.map(d => d.pending),
        itemStyle: { color: '#F59E0B' },
        areaStyle: { color: 'rgba(245,158,11,0.08)' },
        lineStyle: { width: 2.5 },
      },
    ],
  }
})

onMounted(() => emailStore.loadStats())
</script>
