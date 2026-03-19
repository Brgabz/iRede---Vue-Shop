import { createApp } from 'vue'
import App from './App.vue'

import PrimeVue from 'primevue/config'
import Aura from '@primevue/themes/aura'
import ConfirmationService from 'primevue/confirmationservice'
import ToastService from 'primevue/toastservice'
import Tooltip from 'primevue/tooltip'

import Button from 'primevue/button'
import Card from 'primevue/card'
import Tag from 'primevue/tag'
import Badge from 'primevue/badge'
import InputNumber from 'primevue/inputnumber'
import InputText from 'primevue/inputtext'
import Select from 'primevue/select'
import Divider from 'primevue/divider'
import Toast from 'primevue/toast'
import ConfirmDialog from 'primevue/confirmdialog'
import Drawer from 'primevue/drawer'

import 'primeicons/primeicons.css'
import './style.css'        


const app = createApp(App)

app.use(PrimeVue, {
  theme: {
    preset: Aura,
    options: {
      darkModeSelector: '.dark',
      cssLayer: {
        name: 'primevue',
        order: 'tailwind-base, primevue, tailwind-utilities',
      },
    },
  },
})

app.use(ConfirmationService)
app.use(ToastService)

app.directive('tooltip', Tooltip)

app.component('Button', Button)
app.component('Card', Card)
app.component('Tag', Tag)
app.component('Badge', Badge)
app.component('InputNumber', InputNumber)
app.component('InputText', InputText)
app.component('Select', Select)
app.component('Divider', Divider)
app.component('Toast', Toast)
app.component('ConfirmDialog', ConfirmDialog)
app.component('Drawer', Drawer)

app.mount('#app')
