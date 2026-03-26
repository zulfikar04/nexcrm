<template>
  <NuxtLayout name="dashboard">

    <!-- Header -->
    <div class="d-flex align-center justify-space-between mb-6">
      <div>
        <div class="text-h5 font-weight-bold">Analytics</div>
        <div class="text-caption text-grey">Track your sales performance</div>
      </div>
      <v-btn-toggle v-model="period" rounded="lg" density="compact" mandatory>
        <v-btn value="week">Week</v-btn>
        <v-btn value="month">Month</v-btn>
        <v-btn value="year">Year</v-btn>
      </v-btn-toggle>
    </div>

    <!-- KPI Cards -->
    <v-row class="mb-6">
      <v-col v-for="kpi in kpis" :key="kpi.title" cols="12" sm="6" lg="3">
        <v-card rounded="lg" elevation="0" border>
          <v-card-text class="pa-5">
            <div class="d-flex align-center justify-space-between">
              <div>
                <div class="text-caption text-grey text-uppercase font-weight-bold mb-1">
                  {{ kpi.title }}
                </div>
                <div class="text-h4 font-weight-bold">{{ kpi.value }}</div>
                <v-chip
                  :color="kpi.growth >= 0 ? 'success' : 'error'"
                  size="x-small"
                  variant="tonal"
                  class="mt-1"
                >
                  <v-icon start size="10">
                    {{ kpi.growth >= 0 ? 'mdi-trending-up' : 'mdi-trending-down' }}
                  </v-icon>
                  {{ Math.abs(kpi.growth) }}% vs last period
                </v-chip>
              </div>
              <v-avatar :color="kpi.color" size="52" rounded="lg">
                <v-icon :icon="kpi.icon" size="24" color="white" />
              </v-avatar>
            </div>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <!-- Charts Row 1 -->
    <v-row class="mb-6">
      <!-- Revenue Chart -->
      <v-col cols="12" md="8">
        <v-card rounded="lg" elevation="0" border>
          <v-card-title class="pa-5 pb-2 font-weight-bold d-flex align-center justify-space-between">
            <span>Revenue Overview</span>
            <v-chip color="success" size="small" variant="tonal">+18.2% this month</v-chip>
          </v-card-title>
          <v-card-text class="pa-4">
            <client-only>
              <apexchart
                type="area"
                height="280"
                :options="revenueChartOptions"
                :series="revenueSeries"
              />
            </client-only>
          </v-card-text>
        </v-card>
      </v-col>

      <!-- Win Rate Donut -->
      <v-col cols="12" md="4">
        <v-card rounded="lg" elevation="0" border height="100%">
          <v-card-title class="pa-5 pb-2 font-weight-bold">Deal Status</v-card-title>
          <v-card-text class="pa-4">
            <client-only>
              <apexchart
                type="donut"
                height="240"
                :options="donutOptions"
                :series="donutSeries"
              />
            </client-only>
            <div class="mt-2">
              <div v-for="item in donutLegend" :key="item.label" class="d-flex justify-space-between align-center mb-2">
                <div class="d-flex align-center ga-2">
                  <div :style="{ width: '10px', height: '10px', borderRadius: '50%', background: item.color }" />
                  <span class="text-body-2">{{ item.label }}</span>
                </div>
                <span class="text-body-2 font-weight-bold">{{ item.value }}</span>
              </div>
            </div>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <!-- Charts Row 2 -->
    <v-row class="mb-6">
      <!-- Pipeline by Stage Bar Chart -->
      <v-col cols="12" md="6">
        <v-card rounded="lg" elevation="0" border>
          <v-card-title class="pa-5 pb-2 font-weight-bold">Pipeline by Stage</v-card-title>
          <v-card-text class="pa-4">
            <client-only>
              <apexchart
                type="bar"
                height="260"
                :options="barOptions"
                :series="barSeries"
              />
            </client-only>
          </v-card-text>
        </v-card>
      </v-col>

      <!-- Monthly Contacts Growth -->
      <v-col cols="12" md="6">
        <v-card rounded="lg" elevation="0" border>
          <v-card-title class="pa-5 pb-2 font-weight-bold">Contacts Growth</v-card-title>
          <v-card-text class="pa-4">
            <client-only>
              <apexchart
                type="line"
                height="260"
                :options="lineOptions"
                :series="lineSeries"
              />
            </client-only>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <!-- Top Deals Table -->
    <v-card rounded="lg" elevation="0" border>
      <v-card-title class="pa-5 pb-0 font-weight-bold">Top Deals</v-card-title>
      <v-card-text>
        <v-table>
          <thead>
            <tr>
              <th>Deal</th>
              <th>Contact</th>
              <th>Stage</th>
              <th>Value</th>
              <th>Close Date</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="deal in topDeals" :key="deal.id">
              <td>
                <div class="font-weight-medium py-2">{{ deal.title }}</div>
              </td>
              <td>
                <div v-if="deal.contacts" class="text-body-2">
                  {{ deal.contacts.full_name }}
                </div>
                <div v-else class="text-grey text-body-2">—</div>
              </td>
              <td>
                <v-chip :color="getStageColor(deal.stage)" size="small" variant="tonal">
                  {{ deal.stage }}
                </v-chip>
              </td>
              <td>
                <span class="font-weight-bold text-primary">
                  ${{ Number(deal.value).toLocaleString() }}
                </span>
              </td>
              <td class="text-grey text-body-2">
                {{ deal.close_date ? formatDate(deal.close_date) : '—' }}
              </td>
            </tr>
            <tr v-if="topDeals.length === 0">
              <td colspan="5" class="text-center pa-8 text-grey">No deals yet</td>
            </tr>
          </tbody>
        </v-table>
      </v-card-text>
    </v-card>

  </NuxtLayout>
</template>

<script setup lang="ts">
const dealsStore = useDealsStore()
const contactsStore = useContactsStore()
const period = ref('month')

// Fetch data
onMounted(() => {
  dealsStore.fetchDeals()
  contactsStore.fetchContacts()
})

// KPI Cards
const kpis = computed(() => [
  {
    title: 'Total Revenue',
    value: '$' + dealsStore.deals
      .filter(d => d.stage === 'Won')
      .reduce((s, d) => s + Number(d.value), 0)
      .toLocaleString(),
    growth: 18.2,
    icon: 'mdi-currency-usd',
    color: 'primary'
  },
  {
    title: 'Active Deals',
    value: dealsStore.deals.filter(d => !['Won','Lost'].includes(d.stage)).length,
    growth: 8.5,
    icon: 'mdi-briefcase',
    color: 'success'
  },
  {
    title: 'Win Rate',
    value: (() => {
      const closed = dealsStore.deals.filter(d => ['Won','Lost'].includes(d.stage)).length
      const won = dealsStore.deals.filter(d => d.stage === 'Won').length
      return closed ? Math.round((won / closed) * 100) + '%' : '0%'
    })(),
    growth: 4.7,
    icon: 'mdi-trophy',
    color: 'warning'
  },
  {
    title: 'Total Contacts',
    value: contactsStore.contacts.length,
    growth: 12.1,
    icon: 'mdi-account-group',
    color: 'error'
  },
])

// Top Deals
const topDeals = computed(() =>
  [...dealsStore.deals]
    .sort((a, b) => Number(b.value) - Number(a.value))
    .slice(0, 5)
)

// Revenue Area Chart
const revenueChartOptions = computed(() => ({
  chart: { toolbar: { show: false }, sparkline: { enabled: false } },
  stroke: { curve: 'smooth', width: 3 },
  fill: { type: 'gradient', gradient: { shadeIntensity: 1, opacityFrom: 0.4, opacityTo: 0.05 } },
  xaxis: { categories: ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'] },
  colors: ['#1A56C4'],
  tooltip: { y: { formatter: (v: number) => '$' + v.toLocaleString() } },
  grid: { borderColor: '#f1f1f1' },
  dataLabels: { enabled: false },
}))

const revenueSeries = [
  { name: 'Revenue', data: [4200, 6800, 5200, 8900, 7600, 11200, 9800, 13400, 11800, 15600, 14200, 18500] }
]

// Donut Chart
const donutSeries = computed(() => {
  const won = dealsStore.deals.filter(d => d.stage === 'Won').length || 0
  const lost = dealsStore.deals.filter(d => d.stage === 'Lost').length || 0
  const active = dealsStore.deals.filter(d => !['Won','Lost'].includes(d.stage)).length || 0
  return [won, lost, active]
})

const donutOptions = {
  chart: { toolbar: { show: false } },
  labels: ['Won', 'Lost', 'Active'],
  colors: ['#4CAF50', '#F44336', '#1A56C4'],
  legend: { show: false },
  plotOptions: { pie: { donut: { size: '70%' } } },
  dataLabels: { enabled: false },
}

const donutLegend = computed(() => [
  { label: 'Won', color: '#4CAF50', value: dealsStore.deals.filter(d => d.stage === 'Won').length },
  { label: 'Lost', color: '#F44336', value: dealsStore.deals.filter(d => d.stage === 'Lost').length },
  { label: 'Active', color: '#1A56C4', value: dealsStore.deals.filter(d => !['Won','Lost'].includes(d.stage)).length },
])

// Bar Chart
const barOptions = {
  chart: { toolbar: { show: false } },
  plotOptions: { bar: { borderRadius: 6, horizontal: false } },
  xaxis: { categories: ['Lead', 'Proposal', 'Negotiation', 'Won', 'Lost'] },
  colors: ['#1A56C4'],
  dataLabels: { enabled: false },
  grid: { borderColor: '#f1f1f1' },
}

const barSeries = computed(() => [{
  name: 'Deals',
  data: ['Lead','Proposal','Negotiation','Won','Lost'].map(s =>
    dealsStore.deals.filter(d => d.stage === s).length
  )
}])

// Line Chart
const lineOptions = {
  chart: { toolbar: { show: false } },
  stroke: { curve: 'smooth', width: 3 },
  xaxis: { categories: ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'] },
  colors: ['#4CAF50'],
  dataLabels: { enabled: false },
  grid: { borderColor: '#f1f1f1' },
}

const lineSeries = [
  { name: 'New Contacts', data: [12, 19, 15, 27, 22, 31, 28, 35, 30, 42, 38, 48] }
]

const getStageColor = (stage: string) => {
  return ({ Lead: 'blue', Proposal: 'orange', Negotiation: 'purple', Won: 'success', Lost: 'error' } as Record<string,string>)[stage] || 'grey'
}

const formatDate = (d: string) =>
  new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
</script>