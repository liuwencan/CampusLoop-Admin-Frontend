import { createApp } from 'vue'
import App from '@/app/App.vue'
import { bootstrap } from '@/app/bootstrap'
import 'ant-design-vue/dist/reset.css'
import '@/shared/styles/main.css'
import '@/shared/styles/admin.css'

const app = createApp(App)
bootstrap(app)
app.mount('#app')
