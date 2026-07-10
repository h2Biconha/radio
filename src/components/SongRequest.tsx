'use client'

import React, { useState } from 'react'
import { Heart, Music, CheckCircle } from 'lucide-react'
import { db } from '@/lib/db'

export default function SongRequest() {
  const [nome, setNome] = useState('')
  const [cidade, setCidade] = useState('')
  const [musica, setMusica] = useState('')
  const [artista, setArtista] = useState('')
  const [dedicatoria, setDedicatoria] = useState('')
  const [enviado, setEnviado] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!nome || !musica) return

    setLoading(true)
    try {
      await db.sendPedido({
        nome_ouvinte: nome,
        cidade: cidade || 'São João del-Rei',
        musica,
        artista,
        dedicatoria
      })
      setEnviado(true)
      // Reset form
      setNome('')
      setCidade('')
      setMusica('')
      setArtista('')
      setDedicatoria('')
      setTimeout(() => setEnviado(false), 4000)
    } catch (err) {
      console.error('Erro ao enviar pedido:', err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div id="pedidos" className="glass border border-white/5 p-6 rounded-[24px] shadow-2xl scroll-mt-24">
      <div className="flex items-center space-x-3 mb-5 border-b border-white/5 pb-4">
        <div className="p-3 bg-[#00E676]/10 rounded-xl">
          <Heart className="w-6 h-6 text-[#00E676] fill-[#00E676]" />
        </div>
        <div>
          <h3 className="font-extrabold text-lg text-white">Pedidos e Dedicatórias</h3>
          <p className="text-xs text-neutral-400">Mande seu recado e peça seu clássico favorito.</p>
        </div>
      </div>

      {enviado ? (
        <div className="bg-[#00E676]/10 border border-[#00E676]/20 p-8 rounded-2xl text-center space-y-3 animate-fade-in">
          <CheckCircle className="w-12 h-12 text-[#00E676] mx-auto animate-[pulse_1.5s_infinite]" />
          <h4 className="font-bold text-white text-base">Pedido Enviado ao Estúdio!</h4>
          <p className="text-xs text-neutral-400 leading-relaxed">
            Seu pedido musical foi registrado com sucesso. Fique ligado na programação da Ecológica FM para ouvir seu flashback e sua dedicatória no ar!
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4 bg-transparent">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] uppercase font-bold text-neutral-400 mb-1.5">Seu Nome *</label>
              <input 
                type="text"
                placeholder="Ex: Pedro de Souza"
                required
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                className="w-full input-glass rounded-xl py-2.5 px-3.5 text-xs focus:outline-none text-white placeholder-neutral-500"
              />
            </div>
            <div>
              <label className="block text-[10px] uppercase font-bold text-neutral-400 mb-1.5">Sua Cidade</label>
              <input 
                type="text"
                placeholder="Ex: São João del-Rei"
                value={cidade}
                onChange={(e) => setCidade(e.target.value)}
                className="w-full input-glass rounded-xl py-2.5 px-3.5 text-xs focus:outline-none text-white placeholder-neutral-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] uppercase font-bold text-neutral-400 mb-1.5">Música Desejada *</label>
              <div className="relative">
                <input 
                  type="text"
                  placeholder="Ex: Hotel California"
                  required
                  value={musica}
                  onChange={(e) => setMusica(e.target.value)}
                  className="w-full input-glass rounded-xl py-2.5 pl-10 pr-3.5 text-xs focus:outline-none text-white placeholder-neutral-500"
                />
                <Music className="w-4 h-4 text-neutral-500 absolute left-3.5 top-3" />
              </div>
            </div>
            <div>
              <label className="block text-[10px] uppercase font-bold text-neutral-400 mb-1.5">Artista/Banda</label>
              <input 
                type="text"
                placeholder="Ex: Eagles"
                value={artista}
                onChange={(e) => setArtista(e.target.value)}
                className="w-full input-glass rounded-xl py-2.5 px-3.5 text-xs focus:outline-none text-white placeholder-neutral-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] uppercase font-bold text-neutral-400 mb-1.5">Dedicatória e Mensagem</label>
            <textarea 
              rows={3}
              placeholder="Ex: Ofereço essa música para toda a equipe da rádio e para minha família no bairro Matosinhos..."
              value={dedicatoria}
              onChange={(e) => setDedicatoria(e.target.value)}
              className="w-full input-glass rounded-xl py-2.5 px-3.5 text-xs focus:outline-none text-white resize-none placeholder-neutral-500"
            />
          </div>

          <button 
            type="submit"
            disabled={loading}
            className="w-full bg-[#00E676] hover:bg-[#33FF8A] text-black font-extrabold py-3.5 rounded-xl text-xs uppercase tracking-wider transition-all duration-200 cursor-pointer shadow-lg shadow-[#00E676]/20 flex items-center justify-center space-x-2 disabled:opacity-50"
          >
            {loading ? (
              <span>Processando...</span>
            ) : (
              <>
                <Heart className="w-4 h-4 fill-current" />
                <span>Enviar Pedido Musical</span>
              </>
            )}
          </button>
        </form>
      )}
    </div>
  )
}
