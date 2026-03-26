export const useActivitiesStore = defineStore('activities', () => {
  const supabase = useSupabaseClient()
  const notif = useNotificationsStore() // ✅
  const activities = ref<any[]>([])
  const loading = ref(false)
  const error = ref('')

  const fetchActivities = async () => {
    loading.value = true
    try {
      const { data, error: err } = await supabase
        .from('activities')
        .select('*, contacts(full_name, company), deals(title)')
        .order('due_date', { ascending: true })
      if (err) throw err
      activities.value = data || []
    } catch (err: any) {
      error.value = err.message
    } finally {
      loading.value = false
    }
  }

  const addActivity = async (activity: any) => {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')
      const { error: err } = await supabase
        .from('activities')
        .insert({ ...activity, user_id: user.id })
      if (err) throw err
      notif.notifyAdded('activity', activity.title) // ✅
      await fetchActivities()
    } catch (err: any) {
      error.value = err.message
    }
  }

  const updateActivity = async (id: string, activity: any) => {
    try {
      const { error: err } = await supabase
        .from('activities')
        .update({ ...activity, updated_at: new Date().toISOString() })
        .eq('id', id)
      if (err) throw err
      notif.notifyUpdated('activity', activity.title || 'Activity') // ✅
      await fetchActivities()
    } catch (err: any) {
      error.value = err.message
    }
  }

  const deleteActivity = async (id: string) => {
    try {
      const activity = activities.value.find(a => a.id === id)
      const { error: err } = await supabase
        .from('activities')
        .delete()
        .eq('id', id)
      if (err) throw err
      notif.notifyDeleted('activity', activity?.title || 'Activity') // ✅
      await fetchActivities()
    } catch (err: any) {
      error.value = err.message
    }
  }

  const toggleDone = async (id: string, currentStatus: string) => {
    const activity = activities.value.find(a => a.id === id)
    const newStatus = currentStatus === 'Done' ? 'Pending' : 'Done'
    await updateActivity(id, { status: newStatus, title: activity?.title })
  }

  const pendingCount = computed(() => activities.value.filter(a => a.status === 'Pending').length)
  const todayActivities = computed(() => {
    const today = new Date().toDateString()
    return activities.value.filter(a => a.due_date && new Date(a.due_date).toDateString() === today)
  })
  const overdueActivities = computed(() =>
    activities.value.filter(a =>
      a.status === 'Pending' && a.due_date && new Date(a.due_date) < new Date()
    )
  )

  return {
    activities, loading, error,
    fetchActivities, addActivity, updateActivity, deleteActivity, toggleDone,
    pendingCount, todayActivities, overdueActivities
  }
})