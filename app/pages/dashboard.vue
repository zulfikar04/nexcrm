<template>
  <NuxtLayout name="dashboard">

    <!-- Stats Cards -->
    <v-row class="mb-4">
      <v-col v-for="stat in stats" :key="stat.title" cols="6" lg="3">
        <v-card rounded="lg" elevation="0" border>
          <v-card-text class="pa-3 pa-md-5">
            <div class="d-flex align-center justify-space-between">
              <div>
                <div class="text-caption text-grey text-uppercase font-weight-bold mb-1">
                  {{ stat.title }}
                </div>
                <div class="text-h5 text-md-h4 font-weight-bold">{{ stat.value }}</div>
                <div class="mt-1">
                  <v-chip
                    :color="stat.growth >= 0 ? 'success' : 'error'"
                    size="x-small"
                    variant="tonal"
                  >
                    <v-icon start size="10">
                      {{ stat.growth >= 0 ? 'mdi-trending-up' : 'mdi-trending-down' }}
                    </v-icon>
                    {{ Math.abs(stat.growth) }}%
                  </v-chip>
                </div>
              </div>
              <v-avatar :color="stat.color" :size="mobile ? 40 : 56" rounded="lg">
                <v-icon :icon="stat.icon" :size="mobile ? 20 : 28" color="white" />
              </v-avatar>
            </div>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <!-- Recent Deals + Pipeline -->
    <v-row>
      <v-col cols="12" md="8">
        <v-card rounded="lg" elevation="0" border>
          <v-card-title class="pa-4 pb-0 font-weight-bold text-body-1">
            Recent Deals
          </v-card-title>
          <v-card-text class="pa-2">
            <v-list lines="two" class="pa-0">
              <v-list-item
                v-for="deal in recentDeals"
                :key="deal.name"
                :title="deal.name"
                :subtitle="deal.company"
                rounded="lg"
                class="mb-1 px-2"
              >
                <template #prepend>
                  <v-avatar color="primary" rounded="lg" size="36" class="mr-2">
                    <span class="text-white text-caption font-weight-bold">
                      {{ deal.name.charAt(0) }}
                    </span>
                  </v-avatar>
                </template>
                <template #append>
                  <div class="text-right">
                    <div class="font-weight-bold text-body-2">{{ deal.value }}</div>
                    <v-chip :color="getStatusColor(deal.status)" size="x-small" variant="tonal">
                      {{ deal.status }}
                    </v-chip>
                  </div>
                </template>
              </v-list-item>
            </v-list>
          </v-card-text>
        </v-card>
      </v-col>

      <v-col cols="12" md="4">
        <v-card rounded="lg" elevation="0" border>
          <v-card-title class="pa-4 pb-0 font-weight-bold text-body-1">
            Pipeline
          </v-card-title>
          <v-card-text class="pa-4">
            <div v-for="stage in pipeline" :key="stage.name" class="mb-3">
              <div class="d-flex justify-space-between mb-1">
                <span class="text-body-2">{{ stage.name }}</span>
                <span class="text-body-2 font-weight-bold">{{ stage.count }}</span>
              </div>
              <v-progress-linear
                :model-value="stage.percentage"
                :color="stage.color"
                rounded
                height="6"
              />
            </div>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

  </NuxtLayout>
</template>

<script setup lang="ts">
import { useDisplay } from 'vuetify'

const { mobile } = useDisplay()

const stats = [
  { title: 'Revenue', value: '$48,295', growth: 12.5, icon: 'mdi-currency-usd', color: 'primary' },
  { title: 'Deals', value: '24', growth: 8.2, icon: 'mdi-briefcase', color: 'success' },
  { title: 'Contacts', value: '1,429', growth: -3.1, icon: 'mdi-account-group', color: 'warning' },
  { title: 'Win Rate', value: '68%', growth: 4.7, icon: 'mdi-trophy', color: 'error' },
]

const recentDeals = [
  { name: 'Ahmad Santoso', company: 'PT Maju Bersama', value: '$12,000', status: 'Won' },
  { name: 'Budi Pratama', company: 'CV Teknologi Indo', value: '$8,500', status: 'Negotiation' },
  { name: 'Citra Dewi', company: 'PT Global Solutions', value: '$15,000', status: 'Proposal' },
  { name: 'Dian Purnama', company: 'Startup Digital ID', value: '$6,200', status: 'Lost' },
  { name: 'Eka Wijaya', company: 'PT Nusa Karya', value: '$9,800', status: 'Won' },
]

const pipeline = [
  { name: 'Lead', count: 42, percentage: 85, color: 'blue' },
  { name: 'Proposal', count: 28, percentage: 60, color: 'orange' },
  { name: 'Negotiation', count: 15, percentage: 35, color: 'purple' },
  { name: 'Won', count: 24, percentage: 55, color: 'green' },
]

const getStatusColor = (status: string) => {
  const colors: Record<string, string> = {
    'Won': 'success', 'Lost': 'error',
    'Negotiation': 'warning', 'Proposal': 'info',
  }
  return colors[status] || 'grey'
}
</script>