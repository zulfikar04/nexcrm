<template>
  <v-app>
    <v-main>
      <v-container class="d-flex align-center justify-center" style="min-height: 100vh;">
        <v-card width="420" elevation="8" rounded="lg">
          <v-card-title class="text-center pa-6 pb-2">
            <div class="text-h5 font-weight-bold text-primary">NexCRM</div>
            <div class="text-subtitle-2 text-grey mt-1">
              {{ isLogin ? 'Sign in to your account' : 'Create your account' }}
            </div>
          </v-card-title>

          <v-card-text class="pa-6">
            <!-- Alert Error -->
            <v-alert
              v-if="auth.error"
              type="error"
              variant="tonal"
              class="mb-4"
              rounded="lg"
              density="compact"
            >
              {{ auth.error }}
            </v-alert>

            <!-- Full Name (Register only) -->
            <v-text-field
              v-if="!isLogin"
              v-model="fullName"
              label="Full Name"
              variant="outlined"
              prepend-inner-icon="mdi-account"
              class="mb-3"
              density="compact"
            />

            <v-text-field
              v-model="email"
              label="Email"
              type="email"
              variant="outlined"
              prepend-inner-icon="mdi-email"
              class="mb-3"
              density="compact"
            />
            <v-text-field
              v-model="password"
              label="Password"
              :type="showPassword ? 'text' : 'password'"
              variant="outlined"
              prepend-inner-icon="mdi-lock"
              :append-inner-icon="showPassword ? 'mdi-eye-off' : 'mdi-eye'"
              @click:append-inner="showPassword = !showPassword"
              class="mb-4"
              density="compact"
            />

            <v-btn
              block
              color="primary"
              size="large"
              rounded="lg"
              :loading="auth.loading"
              @click="submit"
            >
              {{ isLogin ? 'Sign In' : 'Create Account' }}
            </v-btn>

            <div class="text-center mt-3">
              <span class="text-grey text-body-2">
                {{ isLogin ? "Don't have an account?" : "Already have an account?" }}
              </span>
              <v-btn
                variant="text"
                color="primary"
                size="small"
                @click="isLogin = !isLogin"
              >
                {{ isLogin ? 'Register' : 'Sign In' }}
              </v-btn>
            </div>

            <!-- ✅ Demo Account -->
            <v-divider class="my-4" />
            <v-alert
              type="info"
              variant="tonal"
              rounded="lg"
              density="compact"
              class="mb-3"
            >
              <div class="text-caption font-weight-bold mb-1">
                🚀 Try Demo Account — no registration needed!
              </div>
              <div class="text-caption">
                Email: <strong>demo@nexcrm.com</strong>
              </div>
              <div class="text-caption">
                Password: <strong>demo123456</strong>
              </div>
            </v-alert>

            <v-btn
              block
              variant="tonal"
              color="info"
              rounded="lg"
              size="small"
              prepend-icon="mdi-lightning-bolt"
              @click="fillDemo"
            >
              Use Demo Account
            </v-btn>

          </v-card-text>
        </v-card>
      </v-container>
    </v-main>
  </v-app>
</template>

<script setup lang="ts">
const auth = useAuthStore()
const isLogin = ref(true)
const email = ref('')
const password = ref('')
const fullName = ref('')
const showPassword = ref(false)

const user = useSupabaseUser()
watchEffect(() => {
  if (user.value) navigateTo('/dashboard')
})

const submit = async () => {
  if (isLogin.value) {
    await auth.login(email.value, password.value)
  } else {
    await auth.register(email.value, password.value, fullName.value)
  }
}

// ✅ Auto fill demo credentials
const fillDemo = () => {
  isLogin.value = true
  email.value = 'demo@nexcrm.com'
  password.value = 'demo123456'
}
</script>