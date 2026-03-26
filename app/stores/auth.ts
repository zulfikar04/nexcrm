export const useAuthStore = defineStore('auth', () => {
  const supabase = useSupabaseClient()
  const user = useSupabaseUser()
  const router = useRouter()
  const loading = ref(false)
  const error = ref('')

  const login = async (email: string, password: string) => {
    loading.value = true
    error.value = ''
    try {
      const { error: err } = await supabase.auth.signInWithPassword({
        email,
        password
      })
      if (err) throw err
      await router.push('/dashboard')
    } catch (err: any) {
      error.value = err.message
    } finally {
      loading.value = false
    }
  }

  const register = async (email: string, password: string, fullName: string) => {
    loading.value = true
    error.value = ''
    try {
      const { error: err } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { full_name: fullName }
        }
      })
      if (err) throw err
      await router.push('/dashboard')
    } catch (err: any) {
      error.value = err.message
    } finally {
      loading.value = false
    }
  }

  const logout = async () => {
    await supabase.auth.signOut()
    await router.push('/')
  }

  return { user, loading, error, login, register, logout }
})