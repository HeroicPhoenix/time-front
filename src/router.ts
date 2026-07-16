import { createRouter, createWebHistory } from 'vue-router'
import ClockView from './views/ClockView.vue'
import CountdownView from './views/CountdownView.vue'

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', name: 'clock', component: ClockView },
    { path: '/countdown', name: 'countdown', component: CountdownView },
  ],
})
