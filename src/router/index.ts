import { createRouter, createWebHistory } from 'vue-router'

import DefaultLayout from '@/layouts/DefaultLayout.vue'

export const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      component: DefaultLayout,
      children: [
        {
          path: '',
          name: 'simulator',
          component: () => import('@/pages/SimulatorPage.vue'),
        },
      ],
    },
    {
      path: '/simulator',
      redirect: '/',
    },
  ],
  scrollBehavior() {
    return { top: 0 }
  },
})
