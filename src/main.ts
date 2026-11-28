import { createApp } from 'vue';
import { createPinia } from 'pinia';
import { registerSW } from 'virtual:pwa-register';
import App from './App.vue';
import router from './router';

// Only register the PWA service worker in production builds, not during `npm run dev`
if (import.meta.env.PROD) {
  registerSW({ immediate: true });
}
const app = createApp(App);

app.use(createPinia());
app.use(router);

app.mount('#app');
