export const useDealsStore = defineStore('deals', () => {
  const supabase = useSupabaseClient()
  const notif = useNotificationsStore() // ✅
  const deals = ref<any[]>([])
  const loading = ref(false)
  const error = ref('')

  const fetchDeals = async () => {
    loading.value = true
    try {
      const { data, error: err } = await supabase
        .from('deals')
        .select('*, contacts(full_name, company)')
        .order('created_at', { ascending: false })
      if (err) throw err
      deals.value = data || []
    } catch (err: any) {
      error.value = err.message
    } finally {
      loading.value = false
    }
  }

  const addDeal = async (deal: any) => {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')
      const { error: err } = await supabase
        .from('deals')
        .insert({ ...deal, user_id: user.id })
      if (err) throw err
      notif.notifyAdded('deal', deal.title) // ✅
      await fetchDeals()
    } catch (err: any) {
      error.value = err.message
    }
  }

  const updateDeal = async (id: string, deal: any) => {
    try {
      const existing = deals.value.find(d => d.id === id)
      const { error: err } = await supabase
        .from('deals')
        .update({ ...deal, updated_at: new Date().toISOString() })
        .eq('id', id)
      if (err) throw err
      // ✅ Kalau stage berubah, notif khusus
      if (deal.stage && existing?.stage !== deal.stage) {
        notif.notifyDealMoved(existing?.title || deal.title, deal.stage)
      } else if (deal.title) {
        notif.notifyUpdated('deal', deal.title || existing?.title)
      }
      await fetchDeals()
    } catch (err: any) {
      error.value = err.message
    }
  }

  const deleteDeal = async (id: string) => {
    try {
      const deal = deals.value.find(d => d.id === id)
      const { error: err } = await supabase
        .from('deals')
        .delete()
        .eq('id', id)
      if (err) throw err
      notif.notifyDeleted('deal', deal?.title || 'Deal') // ✅
      await fetchDeals()
    } catch (err: any) {
      error.value = err.message
    }
  }

  const dealsByStage = reactive<Record<string, any[]>>({
    Lead: [], Proposal: [], Negotiation: [], Won: [], Lost: [],
  })

  watch(deals, (newDeals) => {
    const stages = ['Lead', 'Proposal', 'Negotiation', 'Won', 'Lost']
    stages.forEach(stage => {
      dealsByStage[stage] = newDeals.filter(d => d.stage === stage)
    })
  }, { immediate: true })

  const moveToStage = async (dealId: string, newStage: string) => {
    const deal = deals.value.find(d => d.id === dealId)
    if (deal) deal.stage = newStage
    try {
      const { error: err } = await supabase
        .from('deals')
        .update({ stage: newStage, updated_at: new Date().toISOString() })
        .eq('id', dealId)
      if (err) throw err
    } catch (err: any) {
      error.value = err.message
      await fetchDeals()
    }
  }

  return { deals, loading, error, fetchDeals, addDeal, updateDeal, deleteDeal, dealsByStage, moveToStage }
})