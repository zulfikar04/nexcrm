export const useContactsStore = defineStore('contacts', () => {
  const supabase = useSupabaseClient()
  const notif = useNotificationsStore() // ✅ tambah ini
  const contacts = ref<any[]>([])
  const loading = ref(false)
  const error = ref('')

  const fetchContacts = async () => {
    loading.value = true
    try {
      const { data, error: err } = await supabase
        .from('contacts')
        .select('*')
        .order('created_at', { ascending: false })
      if (err) throw err
      contacts.value = data || []
    } catch (err: any) {
      error.value = err.message
    } finally {
      loading.value = false
    }
  }

  const addContact = async (contact: any) => {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')
      const { error: err } = await supabase
        .from('contacts')
        .insert({ ...contact, user_id: user.id })
      if (err) throw err
      notif.notifyAdded('contact', contact.full_name) // ✅
      await fetchContacts()
    } catch (err: any) {
      error.value = err.message
    }
  }

  const updateContact = async (id: string, contact: any) => {
    try {
      const { error: err } = await supabase
        .from('contacts')
        .update({ ...contact, updated_at: new Date().toISOString() })
        .eq('id', id)
      if (err) throw err
      notif.notifyUpdated('contact', contact.full_name) // ✅
      await fetchContacts()
    } catch (err: any) {
      error.value = err.message
    }
  }

  const deleteContact = async (id: string) => {
    try {
      const contact = contacts.value.find(c => c.id === id)
      const { error: err } = await supabase
        .from('contacts')
        .delete()
        .eq('id', id)
      if (err) throw err
      notif.notifyDeleted('contact', contact?.full_name || 'Contact') // ✅
      await fetchContacts()
    } catch (err: any) {
      error.value = err.message
    }
  }

  return { contacts, loading, error, fetchContacts, addContact, updateContact, deleteContact }
})