import { createVuetify } from 'vuetify'
import * as components from 'vuetify/components'
import * as directives from 'vuetify/directives'

export default defineNuxtPlugin((nuxtApp) => {
  const vuetify = createVuetify({
    ssr: true,
    components,
    directives,
    theme: {
      defaultTheme: 'light',
      themes: {
        light: {
          colors: {
            primary: '#1A56C4',
            secondary: '#424242',
            background: '#F5F7FA',
          }
        },
        dark: {
          colors: {
            primary: '#4D8EF0',
            secondary: '#BDBDBD',
            background: '#121212',
          }
        }
      }
    }
  })
  nuxtApp.vueApp.use(vuetify)
})