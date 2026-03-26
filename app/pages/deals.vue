<template>
  <NuxtLayout name="dashboard">

    <!-- Header -->
    <div class="d-flex align-center justify-space-between mb-6">
      <div>
        <div class="text-h5 font-weight-bold">Deals</div>
        <div class="text-caption text-grey">Track your sales pipeline</div>
      </div>
      <v-btn color="primary" prepend-icon="mdi-plus" rounded="lg" @click="openDialog()">
        Add Deal
      </v-btn>
    </div>

    <!-- Summary Stats -->
    <v-row class="mb-6">
      <v-col v-for="stat in pipelineStats" :key="stat.stage" cols="6" md="4" lg="2">
        <v-card rounded="lg" elevation="0" border>
          <v-card-text class="pa-4 text-center">
            <div class="text-caption text-grey text-uppercase font-weight-bold mb-1">
              {{ stat.stage }}
            </div>
            <div class="text-h6 font-weight-bold">{{ stat.count }}</div>
            <div class="text-caption text-grey">${{ stat.total.toLocaleString() }}</div>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <!-- Kanban Board -->
    <div class="kanban-wrapper">
      <div class="kanban-board">
        <div v-for="stage in stages" :key="stage.name" class="kanban-column">

          <!-- Column Header -->
          <div class="d-flex align-center justify-space-between mb-3 px-1">
            <div class="d-flex align-center ga-2">
              <v-icon :color="stage.color" size="16">mdi-circle</v-icon>
              <span class="font-weight-bold text-body-2">{{ stage.name }}</span>
              <v-chip size="x-small" variant="tonal" :color="stage.color">
                {{ localBoards[stage.name]?.length || 0 }}
              </v-chip>
            </div>
          </div>

          <!-- Draggable Cards -->
          <draggable
            :list="localBoards[stage.name]"
            group="deals"
            item-key="id"
            class="kanban-droppable"
            @change="(evt) => onChange(evt, stage.name)"
          >
            <template #item="{ element: deal }">
              <v-card rounded="lg" elevation="0" border class="kanban-card mb-3" hover>
                <v-card-text class="pa-4">
                  <div class="d-flex justify-space-between align-center mb-2">
                    <v-chip :color="getPriorityColor(deal.priority)" size="x-small" variant="tonal">
                      {{ deal.priority }}
                    </v-chip>
                    <div class="d-flex ga-1">
                      <v-btn icon="mdi-pencil" size="x-small" variant="text" color="primary" @click="openDialog(deal)" />
                      <v-btn icon="mdi-delete" size="x-small" variant="text" color="error" @click="confirmDelete(deal)" />
                    </div>
                  </div>
                  <div class="font-weight-bold text-body-2 mb-1">{{ deal.title }}</div>
                  <div v-if="deal.contacts" class="text-caption text-grey mb-2">
                    <v-icon size="12" class="mr-1">mdi-account</v-icon>
                    {{ deal.contacts.full_name }} · {{ deal.contacts.company }}
                  </div>
                  <div class="d-flex justify-space-between align-center mt-3">
                    <span class="text-body-2 font-weight-bold text-primary">
                      ${{ Number(deal.value).toLocaleString() }}
                    </span>
                    <span v-if="deal.close_date" class="text-caption text-grey">
                      <v-icon size="12">mdi-calendar</v-icon>
                      {{ formatDate(deal.close_date) }}
                    </span>
                  </div>
                </v-card-text>
              </v-card>
            </template>

            <!-- Empty State -->
            <template #footer>
              <div v-if="!localBoards[stage.name]?.length" class="kanban-empty text-center text-grey pa-4">
                <v-icon size="32" color="grey-lighten-2">mdi-briefcase-outline</v-icon>
                <div class="text-caption mt-1">No deals</div>
              </div>
            </template>
          </draggable>

        </div>
      </div>
    </div>

    <!-- ADD / EDIT DIALOG -->
    <v-dialog v-model="dialog" max-width="520" persistent>
      <v-card rounded="lg">
        <v-card-title class="pa-6 pb-0 font-weight-bold">
          {{ editingDeal ? 'Edit Deal' : 'Add New Deal' }}
        </v-card-title>
        <v-card-text class="pa-6">
          <v-row>
            <v-col cols="12">
              <v-text-field v-model="form.title" label="Deal Title *" variant="outlined" density="compact" />
            </v-col>
            <v-col cols="12" md="6">
              <v-text-field v-model="form.value" label="Value ($)" type="number" variant="outlined" density="compact" />
            </v-col>
            <v-col cols="12" md="6">
              <v-select
                v-model="form.stage"
                :items="stages.map(s => s.name)"
                label="Stage"
                variant="outlined"
                density="compact"
              />
            </v-col>
            <v-col cols="12" md="6">
              <v-select
                v-model="form.priority"
                :items="['Low', 'Medium', 'High']"
                label="Priority"
                variant="outlined"
                density="compact"
              />
            </v-col>
            <v-col cols="12" md="6">
              <v-text-field v-model="form.close_date" label="Close Date" type="date" variant="outlined" density="compact" />
            </v-col>
            <v-col cols="12">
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
            <v-col cols="12">
              <v-textarea v-model="form.notes" label="Notes" variant="outlined" density="compact" rows="3" />
            </v-col>
          </v-row>
        </v-card-text>
        <v-card-actions class="pa-6 pt-0">
          <v-spacer />
          <v-btn variant="text" @click="closeDialog">Cancel</v-btn>
          <v-btn color="primary" variant="flat" rounded="lg" :loading="store.loading" @click="saveDeal">
            {{ editingDeal ? 'Save Changes' : 'Add Deal' }}
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- DELETE DIALOG -->
    <v-dialog v-model="deleteDialog" max-width="400">
      <v-card rounded="lg">
        <v-card-text class="pa-6 text-center">
          <v-icon size="56" color="error" class="mb-4">mdi-delete-alert</v-icon>
          <div class="text-h6 font-weight-bold mb-2">Delete Deal?</div>
          <div class="text-grey">
            Are you sure you want to delete <strong>{{ deletingDeal?.title }}</strong>?
          </div>
        </v-card-text>
        <v-card-actions class="pa-6 pt-0">
          <v-spacer />
          <v-btn variant="text" @click="deleteDialog = false">Cancel</v-btn>
          <v-btn color="error" variant="flat" rounded="lg" @click="deleteDeal">Delete</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

  </NuxtLayout>
</template>

<script setup lang="ts">
import draggable from 'vuedraggable'

const store = useDealsStore()
const contactsStore = useContactsStore()

const dialog = ref(false)
const deleteDialog = ref(false)
const editingDeal = ref<any>(null)
const deletingDeal = ref<any>(null)

const stages = [
  { name: 'Lead', color: 'blue' },
  { name: 'Proposal', color: 'orange' },
  { name: 'Negotiation', color: 'purple' },
  { name: 'Won', color: 'green' },
  { name: 'Lost', color: 'red' },
]

// ✅ Local reactive board — ini yang dipakai draggable, bukan computed
const localBoards = reactive<Record<string, any[]>>({
  Lead: [], Proposal: [], Negotiation: [], Won: [], Lost: []
})

// ✅ Sync dari store ke localBoards setiap deals berubah
watch(() => store.deals, (newDeals) => {
  stages.forEach(s => {
    localBoards[s.name] = newDeals.filter(d => d.stage === s.name)
  })
}, { immediate: true, deep: true })

// ✅ Handler drag & drop — pakai @change bukan @end
const onChange = async (evt: any, toStage: string) => {
  if (!evt.added) return // hanya proses kalau ada card yang masuk ke kolom ini
  const deal = evt.added.element
  if (!deal?.id || deal.stage === toStage) return
  await store.updateDeal(deal.id, { stage: toStage })
}

const form = ref({
  title: '',
  value: 0,
  stage: 'Lead',
  priority: 'Medium',
  close_date: '',
  contact_id: null as string | null,
  notes: '',
})

const contactItems = computed(() =>
  contactsStore.contacts.map(c => ({
    label: `${c.full_name} — ${c.company || 'No company'}`,
    value: c.id
  }))
)

const pipelineStats = computed(() =>
  stages.map(s => ({
    stage: s.name,
    count: localBoards[s.name]?.length || 0,
    total: localBoards[s.name]?.reduce((sum: number, d: any) => sum + Number(d.value), 0) || 0
  }))
)

const getPriorityColor = (p: string) => {
  return ({ Low: 'grey', Medium: 'orange', High: 'red' } as Record<string, string>)[p] || 'grey'
}

const formatDate = (d: string) =>
  new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })

const openDialog = (deal?: any) => {
  if (deal) {
    editingDeal.value = deal
    form.value = { ...deal }
  } else {
    editingDeal.value = null
    form.value = { title: '', value: 0, stage: 'Lead', priority: 'Medium', close_date: '', contact_id: null, notes: '' }
  }
  dialog.value = true
}

const closeDialog = () => {
  dialog.value = false
  editingDeal.value = null
}

const saveDeal = async () => {
  if (!form.value.title) return
  if (editingDeal.value) {
    await store.updateDeal(editingDeal.value.id, form.value)
  } else {
    await store.addDeal(form.value)
  }
  closeDialog()
}

const confirmDelete = (deal: any) => {
  deletingDeal.value = deal
  deleteDialog.value = true
}

const deleteDeal = async () => {
  await store.deleteDeal(deletingDeal.value.id)
  deleteDialog.value = false
}

onMounted(() => {
  store.fetchDeals()
  contactsStore.fetchContacts()
})
</script>

<style scoped>
.kanban-wrapper {
  overflow-x: auto;
  padding-bottom: 16px;
}
.kanban-board {
  display: flex;
  gap: 16px;
  min-width: max-content;
}
.kanban-column {
  width: 280px;
  min-width: 280px;
  background: rgba(0,0,0,0.02);
  border-radius: 12px;
  padding: 16px;
}
.kanban-droppable {
  min-height: 200px;
}
.kanban-card {
  cursor: grab;
}
.kanban-card:active {
  cursor: grabbing;
}
.kanban-empty {
  border: 2px dashed rgba(0,0,0,0.1);
  border-radius: 12px;
  min-height: 120px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}
</style>