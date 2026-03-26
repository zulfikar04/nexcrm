export const useNotificationsStore = defineStore('notifications', () => {
  const supabase = useSupabaseClient()
  const notifications = ref<any[]>([])
  const unreadCount = computed(() => notifications.value.filter(n => !n.read).length)

  const addNotification = (notif: any) => {
    notifications.value.unshift({
      id: Date.now(),
      read: false,
      time: new Date(),
      ...notif
    })
    if (notifications.value.length > 20) notifications.value.pop()
  }

  // ✅ Helper functions untuk tiap aksi
  const notifyAdded = (type: string, name: string) => {
    const config: Record<string, any> = {
      contact: { icon: 'mdi-account-plus', color: 'success', title: 'Contact Added' },
      deal: { icon: 'mdi-briefcase-plus', color: 'primary', title: 'Deal Added' },
      activity: { icon: 'mdi-calendar-plus', color: 'warning', title: 'Activity Added' },
    }
    const c = config[type] || { icon: 'mdi-plus', color: 'grey', title: 'Item Added' }
    addNotification({ ...c, message: `"${name}" has been added` })
  }

  const notifyUpdated = (type: string, name: string) => {
    const config: Record<string, any> = {
      contact: { icon: 'mdi-account-edit', color: 'info', title: 'Contact Updated' },
      deal: { icon: 'mdi-briefcase-edit', color: 'info', title: 'Deal Updated' },
      activity: { icon: 'mdi-calendar-edit', color: 'info', title: 'Activity Updated' },
    }
    const c = config[type] || { icon: 'mdi-pencil', color: 'grey', title: 'Item Updated' }
    addNotification({ ...c, message: `"${name}" has been updated` })
  }

  const notifyDeleted = (type: string, name: string) => {
    const config: Record<string, any> = {
      contact: { icon: 'mdi-account-remove', color: 'error', title: 'Contact Deleted' },
      deal: { icon: 'mdi-briefcase-remove', color: 'error', title: 'Deal Deleted' },
      activity: { icon: 'mdi-calendar-remove', color: 'error', title: 'Activity Deleted' },
    }
    const c = config[type] || { icon: 'mdi-delete', color: 'error', title: 'Item Deleted' }
    addNotification({ ...c, message: `"${name}" has been deleted` })
  }

  const notifyDealMoved = (title: string, stage: string) => {
    addNotification({
      icon: 'mdi-briefcase-arrow-right',
      color: stage === 'Won' ? 'success' : stage === 'Lost' ? 'error' : 'warning',
      title: 'Deal Stage Changed',
      message: `"${title}" moved to ${stage}`
    })
  }

  const markAllRead = () => notifications.value.forEach(n => n.read = true)
  const markRead = (id: number) => {
    const notif = notifications.value.find(n => n.id === id)
    if (notif) notif.read = true
  }
  const clearAll = () => { notifications.value = [] }

  const subscribeRealtime = () => {
    supabase
      .channel('deals-changes')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'deals' }, (payload) => {
        addNotification({
          type: 'deal', icon: 'mdi-briefcase', color: 'primary',
          title: 'New Deal Added',
          message: `"${payload.new.title}" — $${Number(payload.new.value).toLocaleString()}`,
        })
      })
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'deals' }, (payload) => {
        if (payload.old.stage !== payload.new.stage) {
          notifyDealMoved(payload.new.title, payload.new.stage)
        }
      })
      .subscribe()

    supabase
      .channel('contacts-changes')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'contacts' }, (payload) => {
        addNotification({
          type: 'contact', icon: 'mdi-account-plus', color: 'success',
          title: 'New Contact Added',
          message: `${payload.new.full_name} from ${payload.new.company || 'Unknown'}`,
        })
      })
      .subscribe()
  }

  const unsubscribeRealtime = () => supabase.removeAllChannels()

  return {
    notifications, unreadCount,
    addNotification, notifyAdded, notifyUpdated, notifyDeleted, notifyDealMoved,
    markAllRead, markRead, clearAll,
    subscribeRealtime, unsubscribeRealtime
  }
})