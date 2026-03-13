/**
 * @fileoverview Punto de entrada principal de la aplicación Vue.
 * Configura PrimeVue con tema personalizado Lara, registra componentes globales,
 * servicios de confirmación y notificación (Toast), y monta el router.
 */

import { createApp } from 'vue';
import PrimeVue from 'primevue/config';
import ConfirmationService from 'primevue/confirmationservice';
import ToastService from 'primevue/toastservice';
import App from '@/App.vue';
import PrimeVueComponents from '/src/primevue/components/primevue.js';
import router from '@/router/index.js';
import { themeConfig } from '@/primevue/theme/theme.js';
import './style.css';

const app = createApp(App);

app.use(PrimeVue, {
    theme: themeConfig,
});

app.use(ConfirmationService);
app.use(ToastService);
app.use(PrimeVueComponents);
app.use(router);

app.mount('#app');
