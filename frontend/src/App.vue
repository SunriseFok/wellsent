<template>
  <div id="app" class="app-shell">
    <AppHeader v-if="showHeader" />
    <router-view />
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import AppHeader from './components/AppHeader.vue'
import { useI18n } from './composables/useI18n'

const route = useRoute()
const { initLang } = useI18n()

const showHeader = computed(() => route.name !== 'Login')

onMounted(() => {
  initLang()
})
</script>
