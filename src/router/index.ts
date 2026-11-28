import { createRouter, createWebHistory } from 'vue-router';
import ForecastView from '@/views/ForecastView.vue';

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      name: 'forecast',
      component: ForecastView
    },
    {
      path: '/weather',
      name: 'weather',
      component: () => import('@/views/WeatherView.vue')
    },
    {
      path: '/tides',
      name: 'tides',
      component: () => import('@/views/TidesView.vue')
    },
    {
      path: '/report',
      name: 'report',
      component: () => import('@/views/ReportView.vue')
    },
    {
      path: '/shop',
      name: 'shop',
      component: () => import('@/views/ShopView.vue')
    },
    {
      path: '/about',
      name: 'about',
      component: () => import('@/views/AboutView.vue')
    }
  ]
});

export default router;
