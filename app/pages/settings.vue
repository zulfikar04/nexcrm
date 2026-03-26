<template>
  <NuxtLayout name="dashboard">

    <!-- Header -->
    <div class="mb-6">
      <div class="text-h5 font-weight-bold">Settings</div>
      <div class="text-caption text-grey">Manage your account and preferences</div>
    </div>

    <v-row>
      <!-- Left: Menu -->
      <v-col cols="12" md="3">
        <v-card rounded="lg" elevation="0" border>
          <v-list density="compact" nav class="pa-2">
            <v-list-item
              v-for="item in settingsMenu"
              :key="item.key"
              :prepend-icon="item.icon"
              :title="item.title"
              :value="item.key"
              :active="activeSection === item.key"
              color="primary"
              rounded="lg"
              class="mb-1"
              @click="activeSection = item.key"
            />
          </v-list>
        </v-card>
      </v-col>

      <!-- Right: Content -->
      <v-col cols="12" md="9">

        <!-- Profile Section -->
        <v-card v-if="activeSection === 'profile'" rounded="lg" elevation="0" border>
          <v-card-title class="pa-6 pb-0 font-weight-bold">Profile Information</v-card-title>
          <v-card-text class="pa-6">
            <div class="d-flex align-center ga-4 mb-6">
              <div style="position: relative">
                <v-avatar size="80" rounded="lg" color="primary">
                  <v-img v-if="avatarUrl" :src="avatarUrl" cover />
                  <span v-else class="text-h5 text-white font-weight-bold">
                    {{ user?.email?.charAt(0).toUpperCase() }}
                  </span>
                </v-avatar>
                <v-progress-circular
                  v-if="uploadingAvatar"
                  indeterminate
                  color="primary"
                  size="24"
                  style="position:absolute; top:50%; left:50%; transform:translate(-50%,-50%)"
                />
              </div>
              <div>
                <div class="font-weight-bold text-body-1">{{ user?.email }}</div>
                <div class="text-caption text-grey mt-1">{{ profile.role }}</div>
                <v-btn
                  size="small"
                  variant="tonal"
                  color="primary"
                  class="mt-2"
                  prepend-icon="mdi-camera"
                  :loading="uploadingAvatar"
                  @click="triggerUpload"
                >
                  Change Photo
                </v-btn>
                <v-btn
                  v-if="avatarUrl"
                  size="small"
                  variant="text"
                  color="error"
                  class="mt-2 ml-1"
                  @click="removeAvatar"
                >
                  Remove
                </v-btn>
              </div>
              <input
                ref="fileInput"
                type="file"
                accept="image/*"
                style="display:none"
                @change="uploadAvatar"
              />
            </div>

            <v-row>
              <v-col cols="12" md="6">
                <v-text-field
                  v-model="profile.full_name"
                  label="Full Name"
                  variant="outlined"
                  density="compact"
                />
              </v-col>
              <v-col cols="12" md="6">
                <v-text-field
                  v-model="profile.phone"
                  label="Phone"
                  variant="outlined"
                  density="compact"
                />
              </v-col>
              <v-col cols="12" md="6">
                <v-text-field
                  :value="user?.email"
                  label="Email"
                  variant="outlined"
                  density="compact"
                  disabled
                />
              </v-col>
              <v-col cols="12" md="6">
                <v-select
                  v-model="profile.role"
                  :items="['Sales Manager', 'Sales Rep', 'Admin', 'Viewer']"
                  label="Role"
                  variant="outlined"
                  density="compact"
                />
              </v-col>
              <v-col cols="12">
                <v-textarea
                  v-model="profile.bio"
                  label="Bio"
                  variant="outlined"
                  density="compact"
                  rows="3"
                  placeholder="Tell us about yourself..."
                />
              </v-col>
            </v-row>
          </v-card-text>
          <v-card-actions class="pa-6 pt-0">
            <v-spacer />
            <v-btn
              color="primary"
              variant="flat"
              rounded="lg"
              :loading="saving"
              @click="saveProfile"
            >
              Save Changes
            </v-btn>
          </v-card-actions>
        </v-card>

        <!-- Appearance Section -->
        <v-card v-else-if="activeSection === 'appearance'" rounded="lg" elevation="0" border>
          <v-card-title class="pa-6 pb-0 font-weight-bold">Appearance</v-card-title>
          <v-card-text class="pa-6">
            <div class="text-body-2 font-weight-bold mb-3">Theme</div>
            <v-row class="mb-6">
              <v-col cols="6" md="4">
                <v-card
                  rounded="lg"
                  border
                  :class="{ 'border-primary': selectedTheme === 'light' }"
                  hover
                  @click="setTheme('light')"
                >
                  <v-card-text class="pa-4 text-center">
                    <v-icon size="32" color="orange">mdi-weather-sunny</v-icon>
                    <div class="mt-2 text-body-2 font-weight-bold">Light</div>
                  </v-card-text>
                  <v-icon
                    v-if="selectedTheme === 'light'"
                    color="primary"
                    style="position:absolute; top:8px; right:8px"
                    size="16"
                  >mdi-check-circle</v-icon>
                </v-card>
              </v-col>
              <v-col cols="6" md="4">
                <v-card
                  rounded="lg"
                  border
                  :class="{ 'border-primary': selectedTheme === 'dark' }"
                  hover
                  @click="setTheme('dark')"
                >
                  <v-card-text class="pa-4 text-center">
                    <v-icon size="32" color="blue">mdi-weather-night</v-icon>
                    <div class="mt-2 text-body-2 font-weight-bold">Dark</div>
                  </v-card-text>
                  <v-icon
                    v-if="selectedTheme === 'dark'"
                    color="primary"
                    style="position:absolute; top:8px; right:8px"
                    size="16"
                  >mdi-check-circle</v-icon>
                </v-card>
              </v-col>
            </v-row>

            <v-divider class="mb-4" />

            <div class="text-body-2 font-weight-bold mb-3">Accent Color</div>
            <div class="d-flex ga-3 flex-wrap mb-6">
              <v-btn
                v-for="color in accentColors"
                :key="color.value"
                :color="color.value"
                icon
                size="36"
                variant="flat"
                rounded="lg"
                @click="setColor(color.value)"
              >
                <v-icon v-if="selectedColor === color.value" size="18">mdi-check</v-icon>
              </v-btn>
            </div>

            <v-btn color="primary" variant="flat" rounded="lg" @click="saveAppearance">
              Save Appearance
            </v-btn>
          </v-card-text>
        </v-card>

        <!-- Notifications Section -->
        <v-card v-else-if="activeSection === 'notifications'" rounded="lg" elevation="0" border>
          <v-card-title class="pa-6 pb-0 font-weight-bold">Notification Preferences</v-card-title>
          <v-card-text class="pa-6">
            <div
              v-for="notif in notifSettings"
              :key="notif.key"
              class="d-flex align-center justify-space-between py-3 border-b"
            >
              <div>
                <div class="font-weight-medium text-body-2">{{ notif.title }}</div>
                <div class="text-caption text-grey">{{ notif.description }}</div>
              </div>
              <v-switch
                v-model="notif.enabled"
                color="primary"
                hide-details
                inset
              />
            </div>
          </v-card-text>
          <v-card-actions class="pa-6 pt-0">
            <v-spacer />
            <v-btn color="primary" variant="flat" rounded="lg" @click="saveNotifications">
              Save Preferences
            </v-btn>
          </v-card-actions>
        </v-card>

        <!-- Security Section -->
        <v-card v-else-if="activeSection === 'security'" rounded="lg" elevation="0" border>
          <v-card-title class="pa-6 pb-0 font-weight-bold">Security</v-card-title>
          <v-card-text class="pa-6">
            <div class="text-body-2 font-weight-bold mb-4">Change Password</div>
            <v-row>
              <v-col cols="12">
                <v-text-field
                  v-model="passwords.current"
                  label="Current Password"
                  type="password"
                  variant="outlined"
                  density="compact"
                />
              </v-col>
              <v-col cols="12" md="6">
                <v-text-field
                  v-model="passwords.new"
                  label="New Password"
                  type="password"
                  variant="outlined"
                  density="compact"
                />
              </v-col>
              <v-col cols="12" md="6">
                <v-text-field
                  v-model="passwords.confirm"
                  label="Confirm New Password"
                  type="password"
                  variant="outlined"
                  density="compact"
                />
              </v-col>
            </v-row>

            <v-divider class="my-4" />

            <div class="text-body-2 font-weight-bold mb-2">Danger Zone</div>
            <v-alert type="warning" variant="tonal" rounded="lg" class="mb-4">
              These actions are irreversible. Please be careful.
            </v-alert>
            <v-btn color="error" variant="tonal" rounded="lg" @click="confirmLogoutAll = true">
              Sign Out from All Devices
            </v-btn>
          </v-card-text>
          <v-card-actions class="pa-6 pt-0">
            <v-spacer />
            <v-btn color="primary" variant="flat" rounded="lg" @click="changePassword">
              Update Password
            </v-btn>
          </v-card-actions>
        </v-card>

      </v-col>
    </v-row>

    <!-- Success Snackbar -->
    <v-snackbar v-model="showSaved" color="success" rounded="lg" timeout="3000">
      <v-icon class="mr-2">mdi-check-circle</v-icon>
      Changes saved successfully!
    </v-snackbar>

    <!-- Logout All Confirm -->
    <v-dialog v-model="confirmLogoutAll" max-width="400">
      <v-card rounded="lg">
        <v-card-text class="pa-6 text-center">
          <v-icon size="56" color="warning" class="mb-4">mdi-alert</v-icon>
          <div class="text-h6 font-weight-bold mb-2">Sign Out Everywhere?</div>
          <div class="text-grey">You will be signed out from all devices.</div>
        </v-card-text>
        <v-card-actions class="pa-6 pt-0">
          <v-spacer />
          <v-btn variant="text" @click="confirmLogoutAll = false">Cancel</v-btn>
          <v-btn color="error" variant="flat" rounded="lg" @click="auth.logout">Sign Out All</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

  </NuxtLayout>
</template>

<script setup lang="ts">
import { useTheme } from 'vuetify'

const auth = useAuthStore()
const user = useSupabaseUser()
const supabase = useSupabaseClient()
const theme = useTheme()

const activeSection = ref('profile')
const showSaved = ref(false)
const confirmLogoutAll = ref(false)
const selectedTheme = ref('light')
const selectedColor = ref('#1A56C4')
const saving = ref(false)
const avatarUrl = ref('')
const uploadingAvatar = ref(false)
const fileInput = ref<HTMLInputElement | null>(null)

const settingsMenu = [
  { key: 'profile', title: 'Profile', icon: 'mdi-account' },
  { key: 'appearance', title: 'Appearance', icon: 'mdi-palette' },
  { key: 'notifications', title: 'Notifications', icon: 'mdi-bell' },
  { key: 'security', title: 'Security', icon: 'mdi-shield-lock' },
]

const accentColors = [
  { value: '#1A56C4' },
  { value: '#4CAF50' },
  { value: '#FF5722' },
  { value: '#9C27B0' },
  { value: '#FF9800' },
  { value: '#00BCD4' },
]

const profile = ref({
  full_name: '',
  phone: '',
  role: 'Sales Manager',
  bio: '',
})

const passwords = ref({
  current: '',
  new: '',
  confirm: '',
})

const notifSettings = ref([
  { key: 'new_deal', title: 'New Deal', description: 'Get notified when a new deal is added', enabled: true },
  { key: 'deal_update', title: 'Deal Stage Update', description: 'Get notified when a deal changes stage', enabled: true },
  { key: 'new_contact', title: 'New Contact', description: 'Get notified when a new contact is added', enabled: true },
  { key: 'activity_due', title: 'Activity Due', description: 'Get reminded when an activity is due', enabled: true },
  { key: 'overdue', title: 'Overdue Alert', description: 'Get alerted when activities are overdue', enabled: false },
])

// ✅ Selalu pakai getUser() bukan user.value
const getUser = async () => {
  const { data: { user: currentUser } } = await supabase.auth.getUser()
  return currentUser
}

// ✅ Load profile
const loadProfile = async () => {
  const currentUser = await getUser()
  if (!currentUser) return

  const { data } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', currentUser.id)
    .single()

  if (data) {
    profile.value.full_name = data.full_name || ''
    profile.value.phone = data.phone || ''
    profile.value.role = data.role || 'Sales Manager'
    profile.value.bio = data.bio || ''
    selectedTheme.value = data.theme || 'light'
    selectedColor.value = data.accent_color || '#1A56C4'
    theme.global.name.value = data.theme || 'light'
    avatarUrl.value = data.avatar_url || ''

    if (data.accent_color) {
      theme.themes.value.light.colors.primary = data.accent_color
      theme.themes.value.dark.colors.primary = data.accent_color
    }

    if (data.notif_settings && Object.keys(data.notif_settings).length > 0) {
      notifSettings.value.forEach(n => {
        if (data.notif_settings[n.key] !== undefined) {
          n.enabled = data.notif_settings[n.key]
        }
      })
    }
  }
}

// ✅ Save profile
const saveProfile = async () => {
  saving.value = true
  const currentUser = await getUser()
  if (!currentUser) return

  const { error } = await supabase
    .from('profiles')
    .upsert({
      id: currentUser.id,
      ...profile.value,
      updated_at: new Date().toISOString()
    })
  saving.value = false
  if (!error) showSaved.value = true
}

// ✅ Set theme
const setTheme = (t: string) => {
  selectedTheme.value = t
  theme.global.name.value = t
}

// ✅ Set accent color
const setColor = (color: string) => {
  selectedColor.value = color
  theme.themes.value.light.colors.primary = color
  theme.themes.value.dark.colors.primary = color
}

// ✅ Save appearance
const saveAppearance = async () => {
  const currentUser = await getUser()
  if (!currentUser) return

  const { error } = await supabase
    .from('profiles')
    .upsert({
      id: currentUser.id,
      theme: selectedTheme.value,
      accent_color: selectedColor.value,
      updated_at: new Date().toISOString()
    })
  if (!error) showSaved.value = true
}

// ✅ Save notifications
const saveNotifications = async () => {
  const currentUser = await getUser()
  if (!currentUser) return

  const notifObj = notifSettings.value.reduce((acc, n) => {
    acc[n.key] = n.enabled
    return acc
  }, {} as Record<string, boolean>)

  const { error } = await supabase
    .from('profiles')
    .upsert({
      id: currentUser.id,
      notif_settings: notifObj,
      updated_at: new Date().toISOString()
    })
  if (!error) showSaved.value = true
}

// ✅ Upload avatar
const triggerUpload = () => {
  fileInput.value?.click()
}

const uploadAvatar = async (event: Event) => {
  const file = (event.target as HTMLInputElement).files?.[0]
  if (!file) return

  const currentUser = await getUser()
  if (!currentUser) return

  if (file.size > 2 * 1024 * 1024) {
    alert('File too large! Max 2MB')
    return
  }

  uploadingAvatar.value = true
  try {
    const fileExt = file.name.split('.').pop()
    const filePath = `${currentUser.id}/avatar.${fileExt}`

    const { error: uploadError } = await supabase.storage
      .from('avatars')
      .upload(filePath, file, { upsert: true })

    if (uploadError) throw uploadError

    const { data } = supabase.storage
      .from('avatars')
      .getPublicUrl(filePath)

    avatarUrl.value = data.publicUrl + '?t=' + Date.now()

    await supabase
      .from('profiles')
      .upsert({
        id: currentUser.id,
        avatar_url: avatarUrl.value,
        updated_at: new Date().toISOString()
      })

    showSaved.value = true
  } catch (err: any) {
    console.error('Upload error:', err.message)
  } finally {
    uploadingAvatar.value = false
    if (fileInput.value) fileInput.value.value = ''
  }
}

// ✅ Remove avatar
const removeAvatar = async () => {
  const currentUser = await getUser()
  if (!currentUser) return

  avatarUrl.value = ''
  await supabase
    .from('profiles')
    .upsert({
      id: currentUser.id,
      avatar_url: null,
      updated_at: new Date().toISOString()
    })
  showSaved.value = true
}

const changePassword = () => {
  if (passwords.value.new !== passwords.value.confirm) return
  showSaved.value = true
  passwords.value = { current: '', new: '', confirm: '' }
}

// ✅ Fix: tunggu user ready baru load profile
onMounted(async () => {
  if (!user.value) {
    await new Promise<void>(resolve => {
      const unwatch = watch(user, (val) => {
        if (val) {
          unwatch()
          resolve()
        }
      })
    })
  }
  await loadProfile()
})
</script>

<style scoped>
</style>