<template>
  <NuxtLayout name="dashboard">

    <!-- Header -->
    <div class="d-flex align-center justify-space-between mb-6">
      <div>
        <div class="text-h5 font-weight-bold">Contacts</div>
        <div class="text-caption text-grey">Manage your customer contacts</div>
      </div>
      <v-btn color="primary" prepend-icon="mdi-plus" rounded="lg" @click="openDialog()">
        Add Contact
      </v-btn>
    </div>

    <!-- Search & Filter -->
    <v-row class="mb-4">
      <v-col cols="12" md="6">
        <v-text-field
          v-model="search"
          placeholder="Search contacts..."
          prepend-inner-icon="mdi-magnify"
          variant="outlined"
          density="compact"
          rounded="lg"
          hide-details
          clearable
        />
      </v-col>
      <v-col cols="12" md="3">
        <v-select
          v-model="filterStatus"
          :items="['All', 'Lead', 'Prospect', 'Customer', 'Inactive']"
          variant="outlined"
          density="compact"
          rounded="lg"
          hide-details
        />
      </v-col>
      <v-col cols="12" md="3">
        <v-btn-toggle v-model="viewMode" rounded="lg" density="compact" mandatory>
          <v-btn value="table" icon="mdi-table" />
          <v-btn value="grid" icon="mdi-view-grid" />
        </v-btn-toggle>
      </v-col>
    </v-row>

    <!-- Loading -->
    <div v-if="store.loading" class="d-flex justify-center pa-8">
      <v-progress-circular indeterminate color="primary" />
    </div>

    <!-- TABLE VIEW -->
    <v-card v-else-if="viewMode === 'table'" rounded="lg" elevation="0" border>
      <v-table>
        <thead>
          <tr>
            <th>Name</th>
            <th>Company</th>
            <th>Email</th>
            <th>Phone</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="filteredContacts.length === 0">
            <td colspan="6" class="text-center pa-8 text-grey">
              No contacts found. Add your first contact!
            </td>
          </tr>
          <tr v-for="contact in filteredContacts" :key="contact.id">
            <td>
              <div class="d-flex align-center ga-3 py-2">
                <v-avatar color="primary" size="36" rounded="lg">
                  <span class="text-white text-caption font-weight-bold">
                    {{ contact.full_name?.charAt(0) }}
                  </span>
                </v-avatar>
                <div>
                  <div class="font-weight-medium">{{ contact.full_name }}</div>
                  <div class="text-caption text-grey">{{ contact.position }}</div>
                </div>
              </div>
            </td>
            <td>{{ contact.company || '-' }}</td>
            <td>{{ contact.email || '-' }}</td>
            <td>{{ contact.phone || '-' }}</td>
            <td>
              <v-chip :color="getStatusColor(contact.status)" size="small" variant="tonal">
                {{ contact.status }}
              </v-chip>
            </td>
            <td>
              <v-btn icon="mdi-pencil" size="small" variant="text" color="primary" @click="openDialog(contact)" />
              <v-btn icon="mdi-delete" size="small" variant="text" color="error" @click="confirmDelete(contact)" />
            </td>
          </tr>
        </tbody>
      </v-table>
    </v-card>

    <!-- GRID VIEW -->
    <v-row v-else>
      <v-col
        v-for="contact in filteredContacts"
        :key="contact.id"
        cols="12" sm="6" md="4" lg="3"
      >
        <v-card rounded="lg" elevation="0" border hover>
          <v-card-text class="pa-5">
            <div class="d-flex align-center ga-3 mb-3">
              <v-avatar color="primary" size="48" rounded="lg">
                <span class="text-white font-weight-bold">
                  {{ contact.full_name?.charAt(0) }}
                </span>
              </v-avatar>
              <div>
                <div class="font-weight-bold">{{ contact.full_name }}</div>
                <div class="text-caption text-grey">{{ contact.position || 'No position' }}</div>
              </div>
            </div>
            <div class="text-body-2 text-grey mb-1">
              <v-icon size="14" class="mr-1">mdi-domain</v-icon>
              {{ contact.company || '-' }}
            </div>
            <div class="text-body-2 text-grey mb-1">
              <v-icon size="14" class="mr-1">mdi-email</v-icon>
              {{ contact.email || '-' }}
            </div>
            <div class="text-body-2 text-grey mb-3">
              <v-icon size="14" class="mr-1">mdi-phone</v-icon>
              {{ contact.phone || '-' }}
            </div>
            <div class="d-flex justify-space-between align-center">
              <v-chip :color="getStatusColor(contact.status)" size="small" variant="tonal">
                {{ contact.status }}
              </v-chip>
              <div>
                <v-btn icon="mdi-pencil" size="x-small" variant="text" color="primary" @click="openDialog(contact)" />
                <v-btn icon="mdi-delete" size="x-small" variant="text" color="error" @click="confirmDelete(contact)" />
              </div>
            </div>
          </v-card-text>
        </v-card>
      </v-col>

      <v-col v-if="filteredContacts.length === 0" cols="12">
        <v-card rounded="lg" elevation="0" border>
          <v-card-text class="text-center pa-12 text-grey">
            <v-icon size="64" color="grey-lighten-2">mdi-account-group-outline</v-icon>
            <div class="mt-4">No contacts found. Add your first contact!</div>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <!-- ADD / EDIT DIALOG -->
    <v-dialog v-model="dialog" max-width="560" persistent>
      <v-card rounded="lg">
        <v-card-title class="pa-6 pb-0 font-weight-bold">
          {{ editingContact ? 'Edit Contact' : 'Add New Contact' }}
        </v-card-title>
        <v-card-text class="pa-6">
          <v-row>
            <v-col cols="12">
              <v-text-field v-model="form.full_name" label="Full Name *" variant="outlined" density="compact" />
            </v-col>
            <v-col cols="12" md="6">
              <v-text-field v-model="form.email" label="Email" type="email" variant="outlined" density="compact" />
            </v-col>
            <v-col cols="12" md="6">
              <v-text-field v-model="form.phone" label="Phone" variant="outlined" density="compact" />
            </v-col>
            <v-col cols="12" md="6">
              <v-text-field v-model="form.company" label="Company" variant="outlined" density="compact" />
            </v-col>
            <v-col cols="12" md="6">
              <v-text-field v-model="form.position" label="Position" variant="outlined" density="compact" />
            </v-col>
            <v-col cols="12">
              <v-select
                v-model="form.status"
                :items="['Lead', 'Prospect', 'Customer', 'Inactive']"
                label="Status"
                variant="outlined"
                density="compact"
              />
            </v-col>
            <v-col cols="12">
              <v-textarea v-model="form.notes" label="Notes" variant="outlined" density="compact" rows="3" />
            </v-col>
          </v-row>
        </v-card-text>
        <v-card-actions class="pa-6 pt-0">
          <v-spacer />
          <v-btn variant="text" @click="closeDialog">Cancel</v-btn>
          <v-btn color="primary" variant="flat" rounded="lg" :loading="store.loading" @click="saveContact">
            {{ editingContact ? 'Save Changes' : 'Add Contact' }}
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- DELETE CONFIRM DIALOG -->
    <v-dialog v-model="deleteDialog" max-width="400">
      <v-card rounded="lg">
        <v-card-text class="pa-6 text-center">
          <v-icon size="56" color="error" class="mb-4">mdi-delete-alert</v-icon>
          <div class="text-h6 font-weight-bold mb-2">Delete Contact?</div>
          <div class="text-grey">
            Are you sure you want to delete <strong>{{ deletingContact?.full_name }}</strong>?
            This action cannot be undone.
          </div>
        </v-card-text>
        <v-card-actions class="pa-6 pt-0">
          <v-spacer />
          <v-btn variant="text" @click="deleteDialog = false">Cancel</v-btn>
          <v-btn color="error" variant="flat" rounded="lg" :loading="store.loading" @click="deleteContact">
            Delete
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

  </NuxtLayout>
</template>

<script setup lang="ts">
const store = useContactsStore()

const search = ref('')
const filterStatus = ref('All')
const viewMode = ref('table')
const dialog = ref(false)
const deleteDialog = ref(false)
const editingContact = ref<any>(null)
const deletingContact = ref<any>(null)

const form = ref({
  full_name: '',
  email: '',
  phone: '',
  company: '',
  position: '',
  status: 'Lead',
  notes: '',
})

const filteredContacts = computed(() => {
  return store.contacts.filter(c => {
    const matchSearch = !search.value ||
      c.full_name?.toLowerCase().includes(search.value.toLowerCase()) ||
      c.company?.toLowerCase().includes(search.value.toLowerCase()) ||
      c.email?.toLowerCase().includes(search.value.toLowerCase())
    const matchStatus = filterStatus.value === 'All' || c.status === filterStatus.value
    return matchSearch && matchStatus
  })
})

const getStatusColor = (status: string) => {
  const colors: Record<string, string> = {
    'Lead': 'blue', 'Prospect': 'orange',
    'Customer': 'green', 'Inactive': 'grey'
  }
  return colors[status] || 'grey'
}

const openDialog = (contact?: any) => {
  if (contact) {
    editingContact.value = contact
    form.value = { ...contact }
  } else {
    editingContact.value = null
    form.value = { full_name: '', email: '', phone: '', company: '', position: '', status: 'Lead', notes: '' }
  }
  dialog.value = true
}

const closeDialog = () => {
  dialog.value = false
  editingContact.value = null
}

const saveContact = async () => {
  if (!form.value.full_name) return
  if (editingContact.value) {
    await store.updateContact(editingContact.value.id, form.value)
  } else {
    await store.addContact(form.value)
  }
  closeDialog()
}

const confirmDelete = (contact: any) => {
  deletingContact.value = contact
  deleteDialog.value = true
}

const deleteContact = async () => {
  await store.deleteContact(deletingContact.value.id)
  deleteDialog.value = false
}

onMounted(() => store.fetchContacts())
</script>