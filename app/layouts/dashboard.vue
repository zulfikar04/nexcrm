<template>
  <v-app>
    <v-navigation-drawer
      v-model="drawer"
      :rail="rail && !mobile"
      :temporary="mobile"
      color="grey-darken-4"
    >
      <v-list-item
        prepend-icon="mdi-chart-bubble"
        title="NexCRM"
        nav
        class="py-4"
      >
        <template #append>
          <v-btn
            v-if="!mobile"
            :icon="rail ? 'mdi-chevron-right' : 'mdi-chevron-left'"
            variant="text"
            color="white"
            @click="rail = !rail"
          />
        </template>
      </v-list-item>

      <v-divider color="grey" />

      <v-list density="compact" nav class="mt-2">
        <v-list-item
          v-for="item in menuItems"
          :key="item.title"
          :prepend-icon="item.icon"
          :title="item.title"
          :value="item.title"
          :to="item.to"
          color="primary"
          rounded="lg"
          class="mb-1"
          @click="mobile ? drawer = false : null"
        />
      </v-list>

      <template #append>
        <v-divider color="grey" />
        <v-list-item
          :prepend-avatar="`https://ui-avatars.com/api/?name=${user?.email}&background=1A56C4&color=fff`"
          :title="user?.email"
          :subtitle="userRole"
          nav
          class="py-3"
        >
          <template #append>
            <v-btn
              icon="mdi-logout"
              variant="text"
              color="grey"
              size="small"
              @click="auth.logout"
            />
          </template>
        </v-list-item>
      </template>
    </v-navigation-drawer>

    <!-- Top Bar -->
    <v-app-bar elevation="0" border="b">
      <v-app-bar-nav-icon v-if="mobile" @click="drawer = !drawer" />
      <v-app-bar-title>
        <span class="font-weight-bold">{{ pageTitle }}</span>
      </v-app-bar-title>
      <template #append>
        <v-btn
          :icon="isDark ? 'mdi-weather-sunny' : 'mdi-weather-night'"
          variant="text"
          @click="toggleTheme"
        />
        <!-- ✅ Fix notification button -->
        <v-btn variant="text" class="mr-1" @click="notifDrawer = !notifDrawer">
          <v-badge
            v-if="notifStore.unreadCount > 0"
            color="error"
            :content="notifStore.unreadCount"
          >
            <v-icon>mdi-bell-outline</v-icon>
          </v-badge>
          <v-icon v-else>mdi-bell-outline</v-icon>
        </v-btn>
      </template>
    </v-app-bar>

    <!-- Main Content -->
    <v-main>
      <v-container fluid class="pa-3 pa-md-6">
        <slot />
      </v-container>
    </v-main>

    <!-- ✅ Fix Notification Drawer — pakai v-dialog di mobile -->
    <template v-if="mobile">
      <v-dialog v-model="notifDrawer" fullscreen transition="dialog-bottom-transition">
        <v-card>
          <v-toolbar color="white" border="b">
            <v-toolbar-title class="font-weight-bold">Notifications</v-toolbar-title>
            <template #append>
              <v-btn size="small" variant="text" color="primary" @click="notifStore.markAllRead">
                Mark all read
              </v-btn>
              <v-btn size="small" variant="text" color="error" @click="notifStore.clearAll">
                Clear
              </v-btn>
              <v-btn icon="mdi-close" variant="text" @click="notifDrawer = false" />
            </template>
          </v-toolbar>

          <div v-if="notifStore.notifications.length === 0" class="text-center pa-8 text-grey">
            <v-icon size="48" color="grey-lighten-2">mdi-bell-off-outline</v-icon>
            <div class="mt-2 text-body-2">No notifications yet</div>
          </div>

          <v-list lines="two" class="pa-2">
            <v-list-item
              v-for="notif in notifStore.notifications"
              :key="notif.id"
              :class="{ 'bg-blue-lighten-5': !notif.read }"
              rounded="lg"
              class="mb-1"
              @click="notifStore.markRead(notif.id)"
            >
              <template #prepend>
                <v-avatar :color="notif.color" size="40" rounded="lg">
                  <v-icon :icon="notif.icon" size="20" color="white" />
                </v-avatar>
              </template>
              <v-list-item-title class="font-weight-bold text-body-2">
                {{ notif.title }}
              </v-list-item-title>
              <v-list-item-subtitle class="text-caption">
                {{ notif.message }}
              </v-list-item-subtitle>
              <template #append>
                <div class="text-caption text-grey">{{ formatTime(notif.time) }}</div>
              </template>
            </v-list-item>
          </v-list>
        </v-card>
      </v-dialog>
    </template>

    <!-- ✅ Desktop — pakai navigation drawer biasa -->
    <template v-else>
      <v-navigation-drawer
        v-model="notifDrawer"
        location="right"
        temporary
        width="340"
      >
        <div class="d-flex align-center justify-space-between pa-4 border-b">
          <div class="font-weight-bold text-body-1">Notifications</div>
          <div class="d-flex ga-1 align-center">
            <v-btn size="small" variant="text" color="primary" @click="notifStore.markAllRead">
              Mark all read
            </v-btn>
            <v-btn size="small" variant="text" color="error" @click="notifStore.clearAll">
              Clear
            </v-btn>
            <v-btn icon="mdi-close" size="small" variant="text" @click="notifDrawer = false" />
          </div>
        </div>

        <div v-if="notifStore.notifications.length === 0" class="text-center pa-8 text-grey">
          <v-icon size="48" color="grey-lighten-2">mdi-bell-off-outline</v-icon>
          <div class="mt-2 text-body-2">No notifications yet</div>
        </div>

        <v-list lines="two" class="pa-2">
          <v-list-item
            v-for="notif in notifStore.notifications"
            :key="notif.id"
            :class="{ 'bg-blue-lighten-5': !notif.read }"
            rounded="lg"
            class="mb-1"
            @click="notifStore.markRead(notif.id)"
          >
            <template #prepend>
              <v-avatar :color="notif.color" size="40" rounded="lg">
                <v-icon :icon="notif.icon" size="20" color="white" />
              </v-avatar>
            </template>
            <v-list-item-title class="font-weight-bold text-body-2">
              {{ notif.title }}
            </v-list-item-title>
            <v-list-item-subtitle class="text-caption">
              {{ notif.message }}
            </v-list-item-subtitle>
            <template #append>
              <div class="text-caption text-grey">{{ formatTime(notif.time) }}</div>
            </template>
          </v-list-item>
        </v-list>
      </v-navigation-drawer>
    </template>

  </v-app>
</template>

<script setup lang="ts">
import { useTheme, useDisplay } from 'vuetify'

const auth = useAuthStore()
const user = useSupabaseUser()
const theme = useTheme()
const route = useRoute()
const notifStore = useNotificationsStore()
const { mobile } = useDisplay()

const drawer = ref(!mobile.value)
const rail = ref(false)
const isDark = ref(false)
const notifDrawer = ref(false)
const userRole = ref('Sales Manager')

watch(mobile, (isMobile) => {
  drawer.value = !isMobile
})

const menuItems = [
  { title: 'Dashboard', icon: 'mdi-view-dashboard', to: '/dashboard' },
  { title: 'Contacts', icon: 'mdi-account-group', to: '/contacts' },
  { title: 'Deals', icon: 'mdi-briefcase', to: '/deals' },
  { title: 'Activities', icon: 'mdi-calendar-check', to: '/activities' },
  { title: 'Analytics', icon: 'mdi-chart-line', to: '/analytics' },
  { title: 'Settings', icon: 'mdi-cog', to: '/settings' },
]

const pageTitle = computed(() => {
  const current = menuItems.find(item => item.to === route.path)
  return current?.title || 'Dashboard'
})

const toggleTheme = () => {
  isDark.value = !isDark.value
  theme.global.name.value = isDark.value ? 'dark' : 'light'
}

const formatTime = (time: Date) => {
  const diff = Date.now() - new Date(time).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'Just now'
  if (mins < 60) return `${mins}m ago`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `${hours}h ago`
  return new Date(time).toLocaleDateString()
}

watchEffect(() => {
  if (!user.value) navigateTo('/')
})

onMounted(() => notifStore.subscribeRealtime())
onUnmounted(() => notifStore.unsubscribeRealtime())
</script>