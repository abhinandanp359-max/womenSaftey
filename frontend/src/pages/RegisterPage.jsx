import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function RegisterPage() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', confirm: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (form.password !== form.confirm) {
      return setError('Passwords do not match')
    }
    if (form.password.length < 6) {
      return setError('Password must be at least 6 characters')
    }

    setLoading(true)
    try {
      await register(form.name, form.email, form.password, form.phone)
      navigate('/')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value })

  return (
    <div className="min-h-screen flex">
      {/* Left branding */}
      <div className="hidden lg:flex flex-col justify-center items-center flex-1 hero-gradient text-white p-12">
        <div className="max-w-md text-center space-y-6">
          <div className="text-8xl">🛡️</div>
          <h1 className="text-4xl font-black">Join SafeGuard</h1>
          <p className="text-pink-100 text-lg">
            Create your account and take control of your personal safety today.
          </p>
          <ul className="text-left space-y-3 text-pink-100">
            {[
              '✅ One-tap SOS alerts to loved ones',
              '✅ Real-time GPS location sharing',
              '✅ Emergency contact management',
              '✅ Fake call for discreet safety',
            ].map((item) => (
              <li key={item} className="flex items-center gap-2">{item}</li>
            ))}
          </ul>
        </div>
      </div>

      {/* Form */}
      <div className="flex-1 flex items-center justify-center p-6 bg-gray-50 dark:bg-gray-950 overflow-y-auto">
        <div className="w-full max-w-md space-y-7 py-8">
          <div className="lg:hidden text-center">
            <span className="text-5xl">🛡️</span>
            <h1 className="text-2xl font-black mt-2 text-primary-600">SafeGuard</h1>
          </div>

          <div>
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white">Create account</h2>
            <p className="text-gray-500 dark:text-gray-400 mt-1">Get started with your safety companion</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-700 text-red-600 dark:text-red-400 rounded-xl px-4 py-3 text-sm">
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Full Name</label>
                <input id="reg-name" type="text" required placeholder="Jane Doe" className="input-field" value={form.name} onChange={set('name')} />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Email Address</label>
                <input id="reg-email" type="email" required placeholder="you@example.com" className="input-field" value={form.email} onChange={set('email')} />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Phone Number</label>
                <input id="reg-phone" type="tel" required placeholder="+91 98765 43210" className="input-field" value={form.phone} onChange={set('phone')} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Password</label>
                <input id="reg-password" type="password" required placeholder="Min 6 characters" className="input-field" value={form.password} onChange={set('password')} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Confirm Password</label>
                <input id="reg-confirm" type="password" required placeholder="Repeat password" className="input-field" value={form.confirm} onChange={set('confirm')} />
              </div>
            </div>

            <button
              id="reg-submit"
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-primary-500 to-primary-700 hover:from-primary-600 hover:to-primary-800 text-white font-semibold text-lg shadow-lg hover:shadow-primary-500/30 transition-all duration-200 disabled:opacity-60"
            >
              {loading ? 'Creating account…' : 'Create Account 🛡️'}
            </button>
          </form>

          <p className="text-center text-gray-500 dark:text-gray-400">
            Already have an account?{' '}
            <Link to="/login" className="text-primary-500 hover:text-primary-600 font-semibold hover:underline">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
