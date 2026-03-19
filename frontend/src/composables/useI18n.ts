import { ref, computed } from 'vue'
import zh from '../locales/zh'
import en from '../locales/en'

const messages = {
  zh,
  en,
}

const currentLang = ref<'zh' | 'en'>('zh')

export function useI18n() {
  const t = (key: string, params?: Record<string, string | number>): string => {
    const keys = key.split('.')
    let value: any = messages[currentLang.value]

    for (const k of keys) {
      if (value && typeof value === 'object') {
        value = value[k]
      } else {
        return key
      }
    }

    if (typeof value === 'string' && params) {
      return value.replace(/\{(\w+)\}/g, (_, key) => String(params[key] ?? `{${key}}`))
    }

    return typeof value === 'string' ? value : key
  }

  const setLang = (lang: 'zh' | 'en') => {
    currentLang.value = lang
    localStorage.setItem('app-lang', lang)
  }

  const toggleLang = () => {
    const newLang = currentLang.value === 'zh' ? 'en' : 'zh'
    setLang(newLang)
  }

  const initLang = () => {
    const saved = localStorage.getItem('app-lang')
    if (saved === 'zh' || saved === 'en') {
      currentLang.value = saved
    }
  }

  const isZh = computed(() => currentLang.value === 'zh')
  const isEn = computed(() => currentLang.value === 'en')

  return {
    t,
    lang: currentLang,
    setLang,
    toggleLang,
    initLang,
    isZh,
    isEn,
  }
}

export const i18n = {
  t: (key: string, params?: Record<string, string | number>): string => {
    const keys = key.split('.')
    let value: any = messages[currentLang.value]

    for (const k of keys) {
      if (value && typeof value === 'object') {
        value = value[k]
      } else {
        return key
      }
    }

    if (typeof value === 'string' && params) {
      return value.replace(/\{(\w+)\}/g, (_, key) => String(params[key] ?? `{${key}}`))
    }

    return typeof value === 'string' ? value : key
  },
  lang: currentLang,
}
