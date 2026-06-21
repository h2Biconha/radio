'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ShieldCheck, Lock, Mail, AlertTriangle } from 'lucide-react'
import { supabase } from '@/lib/db'

export default function AdminLogin() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errorMsg, setErrorMsg] = useState('')
  const [loading, setLoading] = useState(false)

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setErrorMsg('')

    // Try Supabase Auth first
    const client = supabase as any
    if (client) {
      try {
        const { error } = await client.auth.signInWithPassword({
          email,
          password
        })
        if (!error) {
          const role = email.toLowerCase().includes('admin') ? 'admin' : 'locutor'
          localStorage.setItem('ecologica_admin_role', role)
          router.push('/admin/dashboard')
          return
        }
        setErrorMsg('Credenciais inválidas no Supabase.')
      } catch (err) {
        console.error('Erro de autenticação Supabase:', err)
      }
    }

    // Mock Fallback for local dev/testing
    const lowerEmail = email.toLowerCase().trim()
    const cleanPassword = password.trim()

    if (lowerEmail === 'admin@ecologicafm.com.br' && cleanPassword === 'admin') {
      localStorage.setItem('ecologica_admin_token', 'mocked_admin_token')
      localStorage.setItem('ecologica_admin_role', 'admin')
      router.push('/admin/dashboard')
    } else if (
      (lowerEmail === 'locutor@ecologicafm.com.br' && cleanPassword === 'locutor') ||
      (lowerEmail === 'valdir@ecologicafm.com.br' && cleanPassword === 'valdir') ||
      (lowerEmail === 'bebeto@ecologicafm.com.br' && cleanPassword === 'bebeto') ||
      (lowerEmail === 'miguel@ecologicafm.com.br' && cleanPassword === 'miguel') ||
      (lowerEmail === 'carlinho@ecologicafm.com.br' && cleanPassword === 'carlinho')
    ) {
      localStorage.setItem('ecologica_admin_token', 'mocked_locutor_token')
      localStorage.setItem('ecologica_admin_role', 'locutor')
      router.push('/admin/dashboard')
    } else {
      setErrorMsg('E-mail ou senha incorretos. (Dica de teste: admin@ecologicafm.com.br / admin ou locutor@ecologicafm.com.br / locutor)')
    }
    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-[#121212] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-[#1E1E1E] border border-white/5 rounded-2xl shadow-2xl p-8 space-y-6">
        
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-full bg-[#1DB954]/10 text-[#1DB954] flex items-center justify-center mx-auto shadow-inner">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h1 className="text-xl font-extrabold text-white">Painel Administrativo</h1>
          <p className="text-xs text-[#B3B3B3]">Rádio Ecológica FM 98,7 - São João del-Rei</p>
        </div>

        {/* Error notification */}
        {errorMsg && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-500 text-xs py-2 px-3 rounded-lg flex items-center space-x-2 animate-bounce-short">
            <AlertTriangle className="w-4 h-4 flex-shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-[10px] uppercase font-bold text-[#B3B3B3] mb-1.5">E-mail Corporativo</label>
            <div className="relative">
              <input 
                type="email"
                placeholder="nome@ecologicafm.com.br"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-[#121212] border border-white/10 rounded-lg py-2.5 pl-9 pr-3 text-xs focus:outline-none focus:border-[#1DB954] text-white"
              />
              <Mail className="w-4 h-4 text-gray-500 absolute left-3 top-3" />
            </div>
          </div>

          <div>
            <label className="block text-[10px] uppercase font-bold text-[#B3B3B3] mb-1.5">Senha de Acesso</label>
            <div className="relative">
              <input 
                type="password"
                placeholder="••••••••"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-[#121212] border border-white/10 rounded-lg py-2.5 pl-9 pr-3 text-xs focus:outline-none focus:border-[#1DB954] text-white"
              />
              <Lock className="w-4 h-4 text-gray-500 absolute left-3 top-3" />
            </div>
          </div>

          <button 
            type="submit"
            disabled={loading}
            className="w-full bg-[#1DB954] hover:bg-[#1ed760] text-black font-bold py-3 rounded-full text-xs uppercase tracking-wider transition-all duration-200 cursor-pointer disabled:opacity-50 flex items-center justify-center space-x-1.5 shadow-lg shadow-[#1db954]/10"
          >
            <span>{loading ? 'Autenticando...' : 'Acessar Painel'}</span>
          </button>
        </form>

        <div className="text-center pt-2">
          <Link href="/" className="text-xs text-[#B3B3B3] hover:text-white transition-colors">
            ← Voltar para a Rádio ao Vivo
          </Link>
        </div>

      </div>
    </div>
  )
}
