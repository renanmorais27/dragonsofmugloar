import { createRouter, createWebHistory } from 'vue-router'
import { getSavedGameId } from '@/services/storage'

const baseUrl = import.meta.env.BASE_URL

if (import.meta.env.DEV && baseUrl !== '/' && !location.pathname.startsWith(baseUrl)) {
  console.warn(
    `[Router] BASE_URL is "${baseUrl}" but the app is served from "${location.pathname}". Routes may 404 in production.`,
  )
}

const router = createRouter({
  history: createWebHistory(baseUrl),
  routes: [
    {
      path: '/',
      name: 'home',
      component: () => import('@/pages/HomePage.vue'),
    },
    {
      path: '/game',
      name: 'game',
      component: () => import('@/pages/GamePage.vue'),
    },
    {
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      component: () => import('@/pages/NotFoundPage.vue'),
    },
  ],
})

router.beforeEach((to) => {
  if (to.name === 'game') {
    const savedId = getSavedGameId()
    if (!savedId && to.query.fresh !== 'true') {
      return { name: 'home' }
    }
  }
})

export default router
