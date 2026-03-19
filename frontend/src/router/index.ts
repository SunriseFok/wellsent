import { createRouter, createWebHashHistory } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('../views/LoginView.vue'),
    meta: { public: true },
  },
  {
    path: '/overview',
    name: 'Overview',
    component: () => import('../views/OverviewView.vue'),
  },
  {
    path: '/emails',
    name: 'EmailList',
    component: () => import('../views/EmailListView.vue'),
  },
  {
    path: '/emails/:id',
    name: 'EmailDetail',
    component: () => import('../views/EmailDetailView.vue'),
  },
  {
    path: '/dashboard',
    name: 'Dashboard',
    component: () => import('../views/DashboardView.vue'),
  },
  {
    path: '/settings',
    name: 'Settings',
    component: () => import('../views/SettingsView.vue'),
  },
  {
    path: '/',
    redirect: '/overview',
  },
]

const router = createRouter({
  history: createWebHashHistory(),
  routes,
})

router.beforeEach(async (to) => {
  const authStore = useAuthStore()
  if (!authStore.checked) {
    await authStore.checkAuth()
  }

  if (to.meta.public) {
    if (authStore.isLoggedIn && to.name === 'Login') {
      return { path: '/overview' }
    }
    return true
  }

  if (!authStore.isLoggedIn) {
    return { name: 'Login' }
  }

  return true
})

export default router
