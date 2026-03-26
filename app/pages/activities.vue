<template>
  <NuxtLayout name="dashboard">

    <!-- Header -->
    <div class="d-flex align-center justify-space-between mb-6">
      <div>
        <div class="text-h5 font-weight-bold">Activities</div>
        <div class="text-caption text-grey">Manage your tasks & follow-ups</div>
      </div>
      <v-btn color="primary" prepend-icon="mdi-plus" rounded="lg" @click="openDialog()">
        Add Activity
      </v-btn>
    </div>

    <!-- Summary Cards -->
    <v-row class="mb-6">
      <v-col cols="12" sm="4">
        <v-card rounded="lg" elevation="0" border>
          <v-card-text class="pa-5 d-flex align-center ga-4">
            <v-avatar color="warning" size="48" rounded="lg">
              <v-icon color="white">mdi-clock-outline</v-icon>
            </v-avatar>
            <div>
              <div class="text-caption text-grey text-uppercase font-weight-bold">Pending</div>
              <div class="text-h4 font-weight-bold">{{ store.pendingCount }}</div>
            </div>
          </v-card-text>
        </v-card>
      </v-col>
      <v-col cols="12" sm="4">
        <v-card rounded="lg" elevation="0" border>
          <v-card-text class="pa-5 d-flex align-center ga-4">
            <v-avatar color="primary" size="48" rounded="lg">
              <v-icon color="white">mdi-calendar-today</v-icon>
            </v-avatar>
            <div>
              <div class="text-caption text-grey text-uppercase font-weight-bold">Today</div>
              <div class="text-h4 font-weight-bold">{{ store.todayActivities.length }}</div>
            </div>
          </v-card-text>
        </v-card>
      </v-col>
      <v-col cols="12" sm="4">
        <v-card rounded="lg" elevation="0" border>
          <v-card-text class="pa-5 d-flex align-center ga-4">
            <v-avatar color="error" size="48" rounded="lg">
              <v-icon color="white">mdi-alert-circle</v-icon>
            </v-avatar>
            <div>
              <div class="text-caption text-grey text-uppercase font-weight-bold">Overdue</div>
              <div class="text-h4 font-weight-bold">{{ store.overdueActivities.length }}</div>
            </div>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <!-- Filter Tabs -->
    <v-tabs v-model="activeTab" class="mb-4">
      <v-tab value="all">All</v-tab>
      <v-tab value="pending">
        Pending
        <v-chip size="x-small" color="warning" class="ml-1">{{ store.pendingCount }}</v-chip>
      </v-tab>
      <v-tab value="today">
        Today
        <v-chip size="x-small" color="primary" class="ml-1">{{ store.todayActivities.length }}</v-chip>
      </v-tab>
      <v-tab value="overdue">
        Overdue
        <v-chip size="x-small" color="error" class="ml-1">{{ store.overdueActivities.length }}</v-chip>
      </v-tab>
      <v-tab value="done">Done</v-tab>
    </v-tabs>

    <!-- Search -->
    <v-text-field
      v-model="search"
      placeholder="Search activities..."
      prepend-inner-icon="mdi-magnify"
      variant="outlined"
      density="compact"
      rounded="lg"
      hide-details
      clearable
      class="mb-4"
      style="max-width: 400px"
    />

    <!-- Loading -->
    <div v-if="store.loading" class="d-flex justify-center pa-8">
      <v-progress-circular indeterminate color="primary" />
    </div>

    <!-- Activities List -->
    <v-card v-else rounded="lg" elevation="0" border>
      <div v-if="filteredActivities.length === 0" class="text-center pa-12 text-grey">
        <v-icon size="64" color="grey-lighten-2">mdi-calendar-blank-outline</v-icon>
        <div class="mt-4">No activities found</div>
      </div>

      <v-list v-else lines="two" class="pa-2">
        <v-list-item
          v-for="activity in filteredActivities"
          :key="activity.id"
          rounded="lg"
          class="mb-1"
          :class="{ 'opacity-60': activity.status === 'Done' }"
        >
          <!-- Type Icon -->
          <template #prepend>
            <v-avatar :color="getTypeColor(activity.type)" size="44" rounded="lg" class="mr-3">
              <v-icon :icon="getTypeIcon(activity.type)" size="22" color="white" />
            </v-avatar>
          </template>

          <!-- Content -->
          <v-list-item-title>
            <span
              class="font-weight-bold"
              :class="{ 'text-decoration-line-through text-grey': activity.status === 'Done' }"
            >
              {{ activity.title }}
            </span>
          </v-list-item-title>
          <v-list-item-subtitle>
            <div class="d-flex align-center ga-2 mt-1 flex-wrap">
              <v-chip size="x-small" :color="getTypeColor(activity.type)" variant="tonal">
                {{ activity.type }}
              </v-chip>
              <v-chip size="x-small" :color="getStatusColor(activity.status)" variant="tonal">
                {{ activity.status }}
              </v-chip>
              <span v-if="activity.contacts" class="text-caption text-grey">
                <v-icon size="12">mdi-account</v-icon>
                {{ activity.contacts.full_name }}
              </span>
              <span v-if="activity.deals" class="text-caption text-grey">
                <v-icon size="12">mdi-briefcase</v-icon>
                {{ activity.deals.title }}
              </span>
              <span v-if="activity.due_date" class="text-caption" :class="isOverdue(activity) ? 'text-error' : 'text-grey'">
                <v-icon size="12">mdi-calendar</v-icon>
                {{ formatDateTime(activity.due_date) }}
                <span v-if="isOverdue(activity)"> • Overdue!</span>
              </span>
            </div>
          </v-list-item-subtitle>

          <!-- Actions -->
          <template #append>
            <div class="d-flex align-center ga-1">
              <v-btn
                :icon="activity.status === 'Done' ? 'mdi-check-circle' : 'mdi-check-circle-outline'"
                :color="activity.status === 'Done' ? 'success' : 'grey'"
                size="small"
                variant="text"
                @click="store.toggleDone(activity.id, activity.status)"
              />
              <v-btn icon="mdi-pencil" size="small" variant="text" color="primary" @click="openDialog(activity)" />
              <v-btn icon="mdi-delete" size="small" variant="text" color="error" @click="confirmDelete(activity)" />
            </div>
          </template>
        </v-list-item>
      </v-list>
    </v-card>

    <!-- ADD / EDIT DIALOG -->
    <v-dialog v-model="dialog" max-width="520" persistent>
      <v-card rounded="lg">
        <v-card-title class="pa-6 pb-0 font-weight-bold">
          {{ editingActivity ? 'Edit Activity' : 'Add New Activity' }}
        </v-card-title>
        <v-card-text class="pa-6">
          <v-row>
            <v-col cols="12">
              <v-text-field v-model="form.title" label="Title *" variant="outlined" density="compact" />
            </v-col>
            <v-col cols="12" md="6">
              <v-select
                v-model="form.type"
                :items="['Call', 'Email', 'Meeting', 'Task', 'Note']"
                label="Type"
                variant="outlined"
                density="compact"
              />
            </v-col>
            <v-col cols="12" md="6">
              <v-select
                v-model="form.status"
                :items="['Pending', 'Done', 'Cancelled']"
                label="Status"
                variant="outlined"
                density="compact"
              />
            </v-col>
            <v-col cols="12">
              <v-text-field
                v-model="form.due_date"
                label="Due Date & Time"
                type="datetime-local"
                variant="outlined"
                density="compact"
              />
            </v-col>
            <v-col cols="12" md="6">
              <v-select
                v-model="form.contact_id"
                :items="contactItems"
                item-title="label"
                item-value="value"
                label="Contact (optional)"
                variant="outlined"
                density="compact"
                clearable
              />
            </v-col>
            <v-col cols="12" md="6">
              <v-select
                v-model="form.deal_id"
                :items="dealItems"
                item-title="label"
                item-value="value"
                label="Deal (optional)"
                variant="outlined"
                density="compact"
                clearable
              />
            </v-col>
            <v-col cols="12">
              <v-textarea v-model="form.description" label="Description" variant="outlined" density="compact" rows="3" />
            </v-col>
          </v-row>
        </v-card-text>
        <v-card-actions class="pa-6 pt-0">
          <v-spacer />
          <v-btn variant="text" @click="closeDialog">Cancel</v-btn>
          <v-btn color="primary" variant="flat" rounded="lg" :loading="store.loading" @click="saveActivity">
            {{ editingActivity ? 'Save Changes' : 'Add Activity' }}
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- DELETE DIALOG -->
    <v-dialog v-model="deleteDialog" max-width="400">
      <v-card rounded="lg">
        <v-card-text class="pa-6 text-center">
          <v-icon size="56" color="error" class="mb-4">mdi-delete-alert</v-icon>
          <div class="text-h6 font-weight-bold mb-2">Delete Activity?</div>
          <div class="text-grey">
            Are you sure you want to delete <strong>{{ deletingActivity?.title }}</strong>?
          </div>
        </v-card-text>
        <v-card-actions class="pa-6 pt-0">
          <v-spacer />
          <v-btn variant="text" @click="deleteDialog = false">Cancel</v-btn>
          <v-btn color="error" variant="flat" rounded="lg" @click="deleteActivity">Delete</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

  </NuxtLayout>
</template>

<script setup lang="ts">
const store = useActivitiesStore()
const contactsStore = useContactsStore()
const dealsStore = useDealsStore()

const activeTab = ref('all')
const search = ref('')
const dialog = ref(false)
const deleteDialog = ref(false)
const editingActivity = ref<any>(null)
const deletingActivity = ref<any>(null)

const form = ref({
  title: '',
  type: 'Call',
  status: 'Pending',
  due_date: '',
  contact_id: null as string | null,
  deal_id: null as string | null,
  description: '',
})

const contactItems = computed(() =>
  contactsStore.contacts.map(c => ({
    label: `${c.full_name} — ${c.company || 'No company'}`,
    value: c.id
  }))
)

const dealItems = computed(() =>
  dealsStore.deals.map(d => ({
    label: d.title,
    value: d.id
  }))
)

const filteredActivities = computed(() => {
  let list = store.activities

  if (activeTab.value === 'pending') list = list.filter(a => a.status === 'Pending')
  else if (activeTab.value === 'today') list = store.todayActivities
  else if (activeTab.value === 'overdue') list = store.overdueActivities
  else if (activeTab.value === 'done') list = list.filter(a => a.status === 'Done')

  if (search.value) {
    list = list.filter(a =>
      a.title?.toLowerCase().includes(search.value.toLowerCase()) ||
      a.description?.toLowerCase().includes(search.value.toLowerCase())
    )
  }

  return list
})

const getTypeIcon = (type: string) => {
  return ({
    Call: 'mdi-phone', Email: 'mdi-email',
    Meeting: 'mdi-account-group', Task: 'mdi-checkbox-marked-circle',
    Note: 'mdi-note-text'
  } as Record<string, string>)[type] || 'mdi-calendar'
}

const getTypeColor = (type: string) => {
  return ({
    Call: 'blue', Email: 'purple',
    Meeting: 'orange', Task: 'green', Note: 'grey'
  } as Record<string, string>)[type] || 'grey'
}

const getStatusColor = (status: string) => {
  return ({ Pending: 'warning', Done: 'success', Cancelled: 'error' } as Record<string, string>)[status] || 'grey'
}

const isOverdue = (activity: any) =>
  activity.status === 'Pending' && activity.due_date && new Date(activity.due_date) < new Date()

const formatDateTime = (d: string) =>
  new Date(d).toLocaleDateString('en-US', {
    month: 'short', day: 'numeric',
    hour: '2-digit', minute: '2-digit'
  })

const openDialog = (activity?: any) => {
  if (activity) {
    editingActivity.value = activity
    form.value = {
      ...activity,
      due_date: activity.due_date
        ? new Date(activity.due_date).toISOString().slice(0, 16)
        : ''
    }
  } else {
    editingActivity.value = null
    form.value = { title: '', type: 'Call', status: 'Pending', due_date: '', contact_id: null, deal_id: null, description: '' }
  }
  dialog.value = true
}

const closeDialog = () => {
  dialog.value = false
  editingActivity.value = null
}

const saveActivity = async () => {
  if (!form.value.title) return
  if (editingActivity.value) {
    await store.updateActivity(editingActivity.value.id, form.value)
  } else {
    await store.addActivity(form.value)
  }
  closeDialog()
}

const confirmDelete = (activity: any) => {
  deletingActivity.value = activity
  deleteDialog.value = true
}

const deleteActivity = async () => {
  await store.deleteActivity(deletingActivity.value.id)
  deleteDialog.value = false
}

onMounted(() => {
  store.fetchActivities()
  contactsStore.fetchContacts()
  dealsStore.fetchDeals()
})
</script>