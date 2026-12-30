import { useState } from 'react'
import { FileText, LoaderCircle, LockKeyhole, Mail } from 'lucide-react'
import { supabase } from '../lib/supabase'

export default function Login({ configError }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function signIn(event) {
    event.preventDefault()
    setError('')
    setSubmitting(true)

    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    })

    if (signInError) setError(signInError.message)
    setSubmitting(false)
  }

  return (
    <main className="login-page">
      <section className="login-card" aria-labelledby="login-title">
        <div className="brand-mark"><FileText size={22} /></div>
        <p className="eyebrow">DRAFTSPACE</p>
        <h1 id="login-title">Your work, in one place.</h1>
        <p className="login-copy">Sign in to create, edit and share documents with your team.</p>

        {configError && <div className="alert error" role="alert">{configError}</div>}

        <form onSubmit={signIn}>
          <label htmlFor="email">Email address</label>
          <div className="input-with-icon">
            <Mail size={17} aria-hidden="true" />
            <input
              id="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
              disabled={submitting || Boolean(configError)}
            />
          </div>

          <label htmlFor="password">Password</label>
          <div className="input-with-icon">
            <LockKeyhole size={17} aria-hidden="true" />
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
              disabled={submitting || Boolean(configError)}
            />
          </div>

          {error && <div className="alert error" role="alert">{error}</div>}
          <button className="primary-button" type="submit" disabled={submitting || Boolean(configError)}>
            {submitting ? <LoaderCircle className="spin" size={18} /> : null}
            {submitting ? 'Signing in...' : 'Sign in'}
          </button>
        </form>
      </section>
    </main>
  )
}
