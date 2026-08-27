import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { Eye, EyeOff, Loader2, AlertCircle } from 'lucide-react'
import { supabase } from '../../lib/supabase'

export default function LoginPage() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    const { error: authError } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    })

    if (authError) {
      setError('Invalid email or password. Please try again.')
      setLoading(false)
    } else {
      navigate('/admin')
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#E8FBFA] via-white to-[#D0F5F3] flex flex-col items-center justify-center p-4">
      {/* Card */}
      <div className="w-full max-w-sm bg-white rounded-3xl shadow-2xl shadow-black/10 border border-gray-100 overflow-hidden">
        {/* Header stripe */}
        <div className="bg-[#0D5C63] px-8 py-7 flex flex-col items-center">
          <div className="w-16 h-16 flex items-center justify-center mb-3">
            <img
              src="/logo.png"
              alt="Clinic Logo"
              className="w-full h-full object-contain brightness-0 invert"
            />
          </div>
          <h1 className="font-heading font-extrabold text-white text-xl text-center leading-tight">
            Dr. Shadiya's
          </h1>
          <p className="text-[#17A2A8] text-xs font-bold uppercase tracking-widest mt-0.5">
            Admin Portal
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleLogin} className="px-7 py-8">
          <h2 className="font-heading font-bold text-[#1A2B3C] text-lg mb-6">
            Sign in to continue
          </h2>

          {/* Email */}
          <div className="mb-4">
            <label className="block text-xs font-bold text-[#5A6B7B] uppercase tracking-wider mb-1.5">
              Email
            </label>
            <input
              id="admin-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@example.com"
              className="w-full px-4 py-3.5 rounded-xl border border-gray-200 text-[#1A2B3C] text-sm font-medium focus:outline-none focus:border-[#17A2A8] focus:ring-2 focus:ring-[#17A2A8]/20 transition-all bg-white"
            />
          </div>

          {/* Password */}
          <div className="mb-6">
            <label className="block text-xs font-bold text-[#5A6B7B] uppercase tracking-wider mb-1.5">
              Password
            </label>
            <div className="relative">
              <input
                id="admin-password"
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-4 pr-12 py-3.5 rounded-xl border border-gray-200 text-[#1A2B3C] text-sm font-medium focus:outline-none focus:border-[#17A2A8] focus:ring-2 focus:ring-[#17A2A8]/20 transition-all bg-white"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8A9AAB] hover:text-[#1A2B3C] transition-colors p-1"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {/* Error */}
          {error && (
            <div className="flex items-center gap-2 bg-red-50 border border-red-200 rounded-xl px-3.5 py-3 mb-5">
              <AlertCircle size={16} className="text-red-500 shrink-0" />
              <p className="text-red-600 text-xs font-medium">{error}</p>
            </div>
          )}

          {/* Submit */}
          <button
            id="admin-login-btn"
            type="submit"
            disabled={loading}
            className="w-full bg-[#17A2A8] hover:bg-[#149298] disabled:opacity-70 text-white font-extrabold py-4 rounded-xl text-sm transition-all shadow-lg shadow-[#17A2A8]/30 active:scale-[0.98] cursor-pointer flex items-center justify-center gap-2 min-h-[52px]"
          >
            {loading ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                Signing in…
              </>
            ) : (
              'Sign In'
            )}
          </button>
        </form>
      </div>

      <p className="text-[#8A9AAB] text-xs mt-6 text-center">
        Dr. Shadiya's Dental Clinic — Admin Access Only
      </p>
    </div>
  )
}
