import { useEffect, useState } from 'react'
import { LoaderCircle } from 'lucide-react'
import Login from './pages/Login'
import Workspace from './pages/Workspace'
import { supabaseConfigError, supabase } from './lib/supabase'
import './App.css'

function App() {
  const [session, setSession] = useState(null)
  const [authLoading, setAuthLoading] = useState(true)

  useEffect(() => {
    if (!supabase) {
      setAuthLoading(false)
      return undefined
    }

    let active = true
    supabase.auth.getSession().then(({ data }) => {
      if (active) {
        setSession(data.session)
        setAuthLoading(false)
      }
    })

    const { data: authListener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!active) return
      setSession(nextSession)
      setAuthLoading(false)
    })

    return () => {
      active = false
      authListener.subscription.unsubscribe()
    }
  }, [])

  if (authLoading) {
    return (
      <main className="auth-loading">
        <LoaderCircle className="spin" size={24} />
        <p>Restoring your session...</p>
      </main>
    )
  }

  if (!session) return <Login configError={supabaseConfigError} />
  return <Workspace key={session.user.id} user={session.user} />
}

export default App
