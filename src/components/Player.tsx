'use client'

import React, { useState, useEffect, useRef } from 'react'
import { 
  Play, 
  Pause, 
  Volume2, 
  VolumeX, 
  History, 
  Radio, 
  Music,
  Heart,
  ChevronUp,
  X,
  MessageSquare
} from 'lucide-react'
import { db } from '@/lib/db'

export default function Player() {
  const [isPlaying, setIsPlaying] = useState(false)
  const [volume, setVolume] = useState(0.8)
  const [isMuted, setIsMuted] = useState(false)
  const [currentTrack, setCurrentTrack] = useState({
    title: 'Carregando...',
    artist: 'Rádio Ecológica FM',
    coverUrl: 'https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?auto=format&fit=crop&q=80&w=150',
    isLive: true
  })
  const [historico, setHistorico] = useState<any[]>([])
  const [showHistory, setShowHistory] = useState(false)
  const [useBackupStream, setUseBackupStream] = useState(false)
  
  const audioRef = useRef<HTMLAudioElement | null>(null)
  
  const streamPrincipal = 'https://server06.srvsh.com.br:7440/;'
  const streamReserva = 'https://server06.srvsh.com.br:7440/;' // standard Shoutcast fallback suffix

  // Fetch Metadata & Last Played History
  useEffect(() => {
    const fetchMetadata = async () => {
      try {
        // Fetch metadata from serverless API route to avoid CORS
        const res = await fetch('/api/metadata')
        const data = await res.json()
        
        if (data.title && data.artist) {
          // Check if song changed to fetch new album cover
          if (data.title !== currentTrack.title || data.artist !== currentTrack.artist) {
            // Fetch cover from iTunes API
            const coverRes = await fetch(
              `https://itunes.apple.com/search?term=${encodeURIComponent(data.artist + ' ' + data.title)}&limit=1`
            )
            const coverData = await coverRes.json()
            const coverUrl = coverData.results?.[0]?.artworkUrl100?.replace('100x100bb', '300x300bb') 
              || 'https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?auto=format&fit=crop&q=80&w=150'

            setCurrentTrack({
              title: data.title,
              artist: data.artist,
              coverUrl,
              isLive: true
            })

            // Update local history
            const newHistoryItem = {
              id: Date.now().toString(),
              titulo: data.title,
              artista: data.artist,
              capa_url: coverUrl,
              tocado_em: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
            }
            setHistorico(prev => [newHistoryItem, ...prev.slice(0, 19)])
          }
        }
      } catch (err) {
        console.error('Erro ao buscar metadados:', err)
      }
    }

    // Initial load
    fetchMetadata()

    // Query every 10 seconds for real-time update
    const interval = setInterval(fetchMetadata, 10000)
    return () => clearInterval(interval)
  }, [currentTrack.title, currentTrack.artist])

  // Get initial history from DB / mock
  useEffect(() => {
    db.getHistoricoMusicas().then(data => {
      const formatted = data.map((item, idx) => ({
        id: item.id || idx.toString(),
        titulo: item.titulo,
        artista: item.artista,
        capa_url: item.capa_url || 'https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?auto=format&fit=crop&q=80&w=150',
        tocado_em: new Date(item.tocado_em).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
      }))
      setHistorico(formatted)
    })
  }, [])

  // Audio Control Handlers
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume
    }
  }, [volume, isMuted])

  const togglePlay = () => {
    if (!audioRef.current) return
    
    if (isPlaying) {
      audioRef.current.pause()
      setIsPlaying(false)
    } else {
      // Shoutcast stream cache-busting to ensure true real-time streaming when playing again
      const cacheBust = `?cb=${Date.now()}`
      audioRef.current.src = (useBackupStream ? streamReserva : streamPrincipal) + cacheBust
      audioRef.current.load()
      
      const playPromise = audioRef.current.play()
      if (playPromise !== undefined) {
        playPromise
          .then(() => setIsPlaying(true))
          .catch((err) => {
            console.error('Erro ao iniciar áudio:', err)
            handleStreamError()
          })
      }
    }
  }

  const handleStreamError = () => {
    console.warn('Erro detectado no streaming principal. Alternando para streaming reserva/backup...')
    setUseBackupStream(true)
    if (audioRef.current) {
      const cacheBust = `?cb=${Date.now()}`
      audioRef.current.src = streamReserva + cacheBust
      audioRef.current.load()
      audioRef.current.play()
        .then(() => setIsPlaying(true))
        .catch(e => console.error('Erro ao iniciar streaming reserva:', e))
    }
  }

  const toggleMute = () => {
    setIsMuted(!isMuted)
  }

  return (
    <>
      <div className="fixed bottom-0 left-0 right-0 bg-[#181818] border-t border-white/5 px-4 py-3 md:py-4 flex items-center justify-between z-50 shadow-2xl glass select-none">
        
        {/* Left Side: Song info */}
        <div className="flex items-center space-x-3 w-1/3 min-w-0">
          <div className="relative w-12 h-12 md:w-14 md:h-14 rounded-md overflow-hidden flex-shrink-0 bg-neutral-800 shadow-md">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img 
              src={currentTrack.coverUrl} 
              alt={currentTrack.title}
              className="w-full h-full object-cover"
            />
            {isPlaying && (
              <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                <div className="flex items-end space-x-0.5 h-4 w-4">
                  <div className="bg-[#1DB954] w-0.5 animate-[pulse_0.8s_infinite_alternate] h-full" style={{ animationDelay: '0.1s' }}></div>
                  <div className="bg-[#1DB954] w-0.5 animate-[pulse_0.8s_infinite_alternate] h-2/3" style={{ animationDelay: '0.3s' }}></div>
                  <div className="bg-[#1DB954] w-0.5 animate-[pulse_0.8s_infinite_alternate] h-full" style={{ animationDelay: '0.5s' }}></div>
                </div>
              </div>
            )}
          </div>
          
          <div className="min-w-0">
            <h4 className="text-sm font-bold text-white truncate hover:underline cursor-pointer">{currentTrack.title}</h4>
            <p className="text-xs text-[#B3B3B3] truncate">{currentTrack.artist}</p>
            <div className="flex items-center space-x-1.5 mt-0.5">
              <span className="w-2 h-2 rounded-full bg-[#1DB954] animate-ping"></span>
              <span className="text-[10px] font-bold text-[#1DB954] tracking-widest uppercase">No Ar</span>
            </div>
          </div>
        </div>

        {/* Center: Controls */}
        <div className="flex flex-col items-center space-y-1 w-1/3">
          <div className="flex items-center space-x-4">
            {/* History Button */}
            <button 
              onClick={() => setShowHistory(true)}
              className="text-[#B3B3B3] hover:text-white transition-colors cursor-pointer"
              title="Histórico de músicas"
            >
              <History className="w-5 h-5" />
            </button>

            {/* Play Button */}
            <button 
              onClick={togglePlay}
              className="w-10 h-10 md:w-12 md:h-12 bg-white text-black hover:scale-105 active:scale-95 transition-all duration-200 rounded-full flex items-center justify-center shadow-lg shadow-white/5 cursor-pointer"
            >
              {isPlaying ? <Pause className="w-5 h-5 fill-current" /> : <Play className="w-5 h-5 fill-current ml-0.5" />}
            </button>

            {/* Pedidos Rápido Trigger */}
            <a 
              href="#pedidos" 
              className="text-[#B3B3B3] hover:text-white transition-colors cursor-pointer"
              title="Pedir Música"
            >
              <Heart className="w-5 h-5 hover:fill-[#1DB954] hover:text-[#1DB954]" />
            </a>
          </div>
        </div>

        {/* Right Side: Volume & Chat Toggle */}
        <div className="flex items-center justify-end space-x-3 w-1/3">
          <div className="hidden md:flex items-center space-x-2 w-28">
            <button onClick={toggleMute} className="text-[#B3B3B3] hover:text-white cursor-pointer">
              {isMuted || volume === 0 ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
            </button>
            <input 
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={isMuted ? 0 : volume}
              onChange={(e) => {
                setVolume(Number(e.target.value))
                setIsMuted(false)
              }}
              className="w-full h-1 bg-[#404040] hover:bg-[#5e5e5e] rounded-lg appearance-none cursor-pointer accent-[#1DB954]"
            />
          </div>

          <a 
            href="#chat" 
            className="p-2 bg-[#282828] text-white hover:bg-[#383838] rounded-full transition-colors cursor-pointer flex items-center justify-center"
            title="Chat ao Vivo"
          >
            <MessageSquare className="w-4 h-4 text-[#1DB954]" />
          </a>
        </div>

      </div>

      {/* HIDDEN HTML5 AUDIO TAG */}
      <audio 
        ref={audioRef} 
        onError={handleStreamError} 
        preload="none"
      />

      {/* DRAWER: MUSIC HISTORY (Últimas 20) */}
      {showHistory && (
        <div className="fixed inset-0 bg-black/80 z-50 flex justify-end animate-fade-in backdrop-blur-sm">
          <div className="w-full max-w-md bg-[#121212] border-l border-white/5 h-full flex flex-col p-6 overflow-hidden relative shadow-2xl">
            
            <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-4">
              <div className="flex items-center space-x-2">
                <History className="w-5 h-5 text-[#1DB954]" />
                <h3 className="text-lg font-bold text-white">Histórico de Músicas</h3>
              </div>
              <button 
                onClick={() => setShowHistory(false)}
                className="text-[#B3B3B3] hover:text-white cursor-pointer"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto space-y-3 pr-2">
              {historico.length === 0 ? (
                <div className="text-center text-[#B3B3B3] py-10">
                  <Music className="w-12 h-12 mx-auto mb-2 text-[#282828] animate-pulse" />
                  Nenhuma música no histórico ainda.
                </div>
              ) : (
                historico.map((item, idx) => (
                  <div 
                    key={item.id || idx} 
                    className="flex items-center space-x-3 p-2 rounded-lg bg-[#1E1E1E]/40 border border-transparent hover:border-white/5 hover:bg-[#1E1E1E] transition-all duration-150"
                  >
                    <img 
                      src={item.capa_url} 
                      alt={item.titulo} 
                      className="w-10 h-10 rounded-md object-cover flex-shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <h4 className="text-sm font-semibold text-white truncate">{item.titulo}</h4>
                      <p className="text-xs text-[#B3B3B3] truncate">{item.artista}</p>
                    </div>
                    <span className="text-[10px] font-semibold text-[#1DB954] bg-[#1DB954]/10 py-1 px-2 rounded-full">
                      {item.tocado_em}
                    </span>
                  </div>
                ))
              )}
            </div>

            <div className="pt-4 border-t border-white/10 text-center">
              <p className="text-xs text-[#B3B3B3]">
                Tocando 24 horas por dia o melhor do Flashback.
              </p>
            </div>

          </div>
        </div>
      )}
    </>
  )
}
