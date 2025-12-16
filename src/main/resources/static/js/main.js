import router from './router.js';
import App from './App.js';

const app = Vue.createApp(App);

// Register Element Plus Icons
for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
    app.component(key, component);
}

app.use(router);
app.use(ElementPlus);
app.mount('#app');
