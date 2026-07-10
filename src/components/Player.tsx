'use client'

import React, { useState, useEffect, useRef, useMemo } from 'react'
import { 
  Play, 
  Pause, 
  Volume2, 
  VolumeX, 
  History, 
  X
} from 'lucide-react'
import { db, GradeProgramacao } from '@/lib/db'

interface PlayerHistoryItem {
  id: string
  titulo: string
  artista: string
  capa_url: string
  tocado_em: string
}

// Pure helper function defined outside the React component to avoid purity/impure-function lint warnings
const getStreamUrlWithCacheBust = (baseStreamUrl: string): string => {
  return `${baseStreamUrl}?cb=${Date.now()}`
}

// Helper to determine the currently active program based on schedule and system time
const getActiveProgram = (grade: GradeProgramacao[]): GradeProgramacao | null => {
  if (!grade || grade.length === 0) return null

  const now = new Date()
  const currentDay = now.getDay() // 0 = Sunday, 1 = Monday, etc.
  
  // Format current local time as "HH:MM"
  const currentHours = now.getHours().toString().padStart(2, '0')
  const currentMinutes = now.getMinutes().toString().padStart(2, '0')
  const currentTimeStr = `${currentHours}:${currentMinutes}`

  // Filter programs for today
  const todaysPrograms = grade.filter(g => g.dia_semana === currentDay)

  for (const prog of todaysPrograms) {
    const { hora_inicio, hora_fim } = prog
    
    // Lexicographical comparison for HH:MM strings
    if (hora_inicio <= hora_fim) {
      if (currentTimeStr >= hora_inicio && currentTimeStr < hora_fim) {
        return prog
      }
    } else {
      // Overnight program
      if (currentTimeStr >= hora_inicio || currentTimeStr < hora_fim) {
        return prog
      }
    }
  }

  return null
}

export default function Player() {
  const [isPlaying, setIsPlaying] = useState(false)
  const [volume, setVolume] = useState(0.8)
  const [isMuted, setIsMuted] = useState(false)
  const [currentTrack, setCurrentTrack] = useState({
    title: 'Carregando...',
    artist: 'Rádio Ecológica FM',
    coverUrl: '/logo-radio.png',
    isLive: true
  })
  const [historico, setHistorico] = useState<PlayerHistoryItem[]>([])
  const [showHistory, setShowHistory] = useState(false)
  const [useBackupStream, setUseBackupStream] = useState(false)
  
  const [spotifyActive, setSpotifyActive] = useState(false)
  const [spotifyTrack, setSpotifyTrack] = useState({
    id: '',
    title: '',
    artist: '',
    coverUrl: ''
  })
  const [logoUrl, setLogoUrl] = useState('/logo-radio.png')
  
  const [grade, setGrade] = useState<GradeProgramacao[]>([])
  const [timeTick, setTimeTick] = useState(Date.now())
  
  const audioRef = useRef<HTMLAudioElement | null>(null)
  
  const [streamPrincipal, setStreamPrincipal] = useState('https://server06.srvsh.com.br:7440/;')
  const [streamReserva, setStreamReserva] = useState('https://server06.srvsh.com.br:7440/;')

  // Load stream URLs, logo, and weekly grade from database config
  useEffect(() => {
    db.getConfig().then(cfg => {
      const main = cfg.streaming_principal.endsWith(';') ? cfg.streaming_principal : cfg.streaming_principal + ';'
      const backup = cfg.streaming_reserva.endsWith(';') ? cfg.streaming_reserva : cfg.streaming_reserva + ';'
      setStreamPrincipal(main)
      setStreamReserva(backup)
      
      if (cfg.logo_url) {
        setLogoUrl(cfg.logo_url)
      }
      
      // Initial Spotify load
      setSpotifyActive(!!cfg.spotify_is_active)
      if (cfg.spotify_is_active) {
        setSpotifyTrack({
          id: cfg.spotify_track_id || '',
          title: cfg.spotify_track_title || '',
          artist: cfg.spotify_track_artist || '',
          coverUrl: cfg.spotify_track_cover || 'https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?auto=format&fit=crop&q=80&w=300'
        })
      }
    })

    db.getGrade().then(setGrade).catch(err => console.error('Erro ao carregar grade no Player:', err))
  }, [])

  // Periodically tick every 10 seconds to update active program name dynamically
  useEffect(() => {
    const interval = setInterval(() => {
      setTimeTick(Date.now())
    }, 10000)
    return () => clearInterval(interval)
  }, [])

  // Poll Spotify configuration from DB every 4 seconds to sync real-time metadata changes
  useEffect(() => {
    const checkSpotify = async () => {
      try {
        const cfg = await db.getConfig()
        setSpotifyActive(!!cfg.spotify_is_active)
        if (cfg.logo_url) {
          setLogoUrl(cfg.logo_url)
        }
        if (cfg.spotify_is_active && cfg.spotify_track_title) {
          setSpotifyTrack({
            id: cfg.spotify_track_id || '',
            title: cfg.spotify_track_title,
            artist: cfg.spotify_track_artist || '',
            coverUrl: cfg.spotify_track_cover || 'https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?auto=format&fit=crop&q=80&w=300'
          })
        }
      } catch (err) {
        console.error('Erro ao verificar Spotify config:', err)
      }
    }

    const interval = setInterval(checkSpotify, 4000)
    return () => clearInterval(interval)
  }, [])

  // Computed track properties to show Spotify info or native stream info
  const displayTrack = useMemo(() => {
    if (spotifyActive && spotifyTrack.title) {
      return {
        title: spotifyTrack.title,
        artist: spotifyTrack.artist,
        coverUrl: spotifyTrack.coverUrl,
        isLive: true,
        isSpotify: true,
        spotifyId: spotifyTrack.id
      }
    }

    // Check if the stream track has generic live keywords or is loading
    const titleLower = (currentTrack.title || '').toLowerCase()
    const artistLower = (currentTrack.artist || '').toLowerCase()
    
    const isGenericLive = 
      !currentTrack.title || 
      titleLower.includes('live broadcast') || 
      titleLower.includes('ao vivo') || 
      artistLower.includes('ao vivo') ||
      titleLower === 'carregando...'

    if (isGenericLive) {
      const activeProg = getActiveProgram(grade)
      if (activeProg && activeProg.programa) {
        return {
          title: activeProg.programa.nome,
          artist: activeProg.programa.locutor?.nome ? `com ${activeProg.programa.locutor.nome}` : 'Ecológica FM 98.7',
          coverUrl: activeProg.programa.foto_url || logoUrl,
          isLive: false,
          isSpotify: false,
          spotifyId: ''
        }
      }

      return {
        title: 'Programação Gravada',
        artist: 'Ecológica FM 98.7',
        coverUrl: logoUrl,
        isLive: false,
        isSpotify: false,
        spotifyId: ''
      }
    }

    return {
      title: currentTrack.title,
      artist: currentTrack.artist,
      coverUrl: currentTrack.coverUrl,
      isLive: currentTrack.isLive,
      isSpotify: false,
      spotifyId: ''
    }
  }, [spotifyActive, spotifyTrack, currentTrack, logoUrl, grade, timeTick])

  // Fetch Metadata & Last Played History
  useEffect(() => {
    const fetchMetadata = async () => {
      try {
        const res = await fetch('/api/metadata')
        const data = await res.json()
        
        if (data.title && data.artist) {
          if (data.title !== currentTrack.title || data.artist !== currentTrack.artist) {
            const coverRes = await fetch(
              `https://itunes.apple.com/search?term=${encodeURIComponent(data.artist + ' ' + data.title)}&limit=1`
            )
            const coverData = await coverRes.json()
            const coverUrl = coverData.results?.[0]?.artworkUrl100?.replace('100x100bb', '300x300bb') 
              || 'https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?auto=format&fit=crop&q=80&w=300'

            setCurrentTrack({
              title: data.title,
              artist: data.artist,
              coverUrl,
              isLive: true
            })

            const newHistoryItem: PlayerHistoryItem = {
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

    fetchMetadata()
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
      const cacheBustSrc = getStreamUrlWithCacheBust(useBackupStream ? streamReserva : streamPrincipal)
      audioRef.current.src = cacheBustSrc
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
      const cacheBustSrc = getStreamUrlWithCacheBust(streamReserva)
      audioRef.current.src = cacheBustSrc
      audioRef.current.load()
      audioRef.current.play()
        .then(() => setIsPlaying(true))
        .catch(err => console.error('Erro ao reproduzir stream reserva:', err))
    }
  }

  return (
    <div className="w-full space-y-4">
      {/* Hidden native audio element */}
      <audio 
        ref={audioRef} 
        preload="none"
        crossOrigin="anonymous"
        onError={handleStreamError}
      />

      {/* HERO PLAYER CARD - MOCKUP STYLE (Beige, Sand tone) */}
      <div className="w-full glass rounded-[36px] p-6 md:p-8 shadow-2xl shadow-black/50 flex flex-col md:flex-row items-center gap-6 md:gap-8 transition-premium relative overflow-hidden select-none border border-white/5">
        
        {/* Leaf design accent in card background */}
        <div className="absolute -bottom-10 -right-10 w-40 h-40 opacity-5 pointer-events-none">
          <svg viewBox="0 0 100 100" fill="currentColor" className="text-[#00E676]">
            <path d="M50,10 C30,30 20,50 30,70 C40,90 60,90 70,70 C80,50 70,30 50,10 Z" />
          </svg>
        </div>

        {/* Left Side: Album Cover */}
        <div className={`w-48 h-48 md:w-56 md:h-56 rounded-[28px] overflow-hidden bg-neutral-900 flex-shrink-0 relative group transition-premium ${isPlaying ? (displayTrack.isSpotify ? 'glow-spotify border-2 border-emerald-500/20' : 'glow-live border-2 border-red-500/20') : 'border border-white/5 shadow-lg'}`}>
          {displayTrack.isSpotify && displayTrack.spotifyId ? (
            <a 
              href={`spotify:track:${displayTrack.spotifyId}`}
              className="block w-full h-full cursor-pointer relative"
              title="Clique para ouvir no aplicativo Spotify do seu PC"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img 
                src={displayTrack.coverUrl} 
                alt="Capa do álbum" 
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-black/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <span className="text-[10px] text-black font-extrabold bg-[#00E676] px-3.5 py-1.5 rounded-full uppercase tracking-wider shadow-lg">
                  Abrir no Spotify
                </span>
              </div>
            </a>
          ) : (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img 
                src={displayTrack.coverUrl} 
                alt="Capa do álbum" 
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              {displayTrack.isLive && (
                <div className="absolute inset-0 bg-black/20 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <span className="text-[10px] text-white font-bold bg-black/60 px-3 py-1 rounded-full uppercase tracking-wider">
                    Ao Vivo
                  </span>
                </div>
              )}
            </>
          )}
        </div>

        {/* Right Side: Track Info & Controls */}
        <div className="flex-1 flex flex-col justify-center items-center md:items-start text-center md:text-left space-y-4 w-full">
          <div className="space-y-2 w-full">
            {/* Live Indicator */}
            <div className="flex items-center justify-center md:justify-start space-x-2">
              <span className={`w-2.5 h-2.5 rounded-full animate-pulse ${displayTrack.isSpotify ? 'bg-emerald-500' : 'bg-red-500'}`}></span>
              <span className={`text-[11px] font-extrabold uppercase tracking-widest ${displayTrack.isSpotify ? 'text-emerald-500' : 'text-red-500'}`}>
                {displayTrack.isSpotify ? 'TOCANDO NO SPOTIFY' : 'AO VIVO'}
              </span>
              {isPlaying && (
                <div className="flex items-end h-3 space-x-0.5 ml-2">
                  <span className="equalizer-bar"></span>
                  <span className="equalizer-bar"></span>
                  <span className="equalizer-bar"></span>
                  <span className="equalizer-bar"></span>
                  <span className="equalizer-bar"></span>
                </div>
              )}
              {useBackupStream && !displayTrack.isSpotify && (
                <span className="text-[9px] bg-amber-500/10 text-amber-500 px-2 py-0.5 rounded font-bold border border-amber-500/10">
                  Backup Stream
                </span>
              )}
            </div>

            {/* Song Title */}
            {displayTrack.isSpotify && displayTrack.spotifyId ? (
              <a 
                href={`spotify:track:${displayTrack.spotifyId}`}
                className="block hover:text-[#00E676] transition-colors cursor-pointer group"
                title="Clique para ouvir no aplicativo Spotify do seu PC"
              >
                <h2 className="text-2xl md:text-3xl lg:text-4xl font-black text-white leading-tight line-clamp-2 group-hover:underline decoration-[#00E676] decoration-2">
                  {displayTrack.title}
                </h2>
              </a>
            ) : (
              <h2 className="text-2xl md:text-3xl lg:text-4xl font-black text-white leading-tight line-clamp-2">
                {displayTrack.title}
              </h2>
            )}

            {/* Artist Name */}
            <p className="text-base font-semibold text-[#9AA5A0]">
              {displayTrack.artist}
            </p>
          </div>

          {/* Controls Row (Play, Mute, Volume, History Button) */}
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 pt-2 w-full">
            {/* Main Play Button */}
            <button 
              onClick={togglePlay}
              className="w-16 h-16 rounded-full bg-[#00E676] hover:bg-[#33FF8A] text-black flex items-center justify-center shadow-lg shadow-[#00E676]/30 hover:scale-105 active:scale-95 transition-premium cursor-pointer focus:outline-none focus:ring-4 focus:ring-[#00E676]/30"
              title={isPlaying ? 'Pausar' : 'Ouvir Rádio'}
            >
              {isPlaying ? (
                <Pause className="w-7 h-7 fill-current" />
              ) : (
                <Play className="w-7 h-7 fill-current translate-x-0.5" />
              )}
            </button>

            {/* Mute Toggle */}
            <button 
              onClick={() => setIsMuted(!isMuted)}
              className="p-3 rounded-full hover:bg-white/5 text-[#9AA5A0] hover:text-white transition-premium hover:scale-105 active:scale-95 cursor-pointer focus:outline-none"
              title={isMuted ? 'Ativar som' : 'Mutar'}
            >
              {isMuted || volume === 0 ? (
                <VolumeX className="w-5.5 h-5.5" />
              ) : (
                <Volume2 className="w-5.5 h-5.5" />
              )}
            </button>

            {/* Volume Slider */}
            <input 
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={isMuted ? 0 : volume}
              onChange={(e) => {
                setVolume(parseFloat(e.target.value))
                if (isMuted) setIsMuted(false)
              }}
              className="w-24 md:w-32 premium-slider focus:outline-none"
              title="Ajustar Volume"
            />

            {/* History Toggle Button */}
            <button 
              onClick={() => setShowHistory(!showHistory)}
              className={`p-3 px-4 rounded-full transition-premium flex items-center space-x-1.5 text-xs font-extrabold active:scale-95 ${
                showHistory 
                  ? 'bg-[#00E676] text-black shadow-md shadow-[#00E676]/20' 
                  : 'hover:bg-white/5 text-[#9AA5A0] hover:text-white'
              } cursor-pointer focus:outline-none`}
              title="Músicas tocadas recentemente"
            >
              <History className="w-5 h-5" />
              <span className="hidden sm:inline">Histórico</span>
            </button>
          </div>
        </div>
      </div>

      {/* TRACK HISTORY DRAWER / TOGGLE SECTION */}
      {showHistory && (
        <div className="dark-glass border border-white/5 rounded-[24px] p-6 shadow-2xl animate-[fadeIn_0.2s_ease-out]">
          <div className="flex items-center justify-between border-b border-white/5 pb-4 mb-4">
            <div className="flex items-center space-x-2">
              <History className="w-5 h-5 text-[#00E676]" />
              <h3 className="font-extrabold text-sm text-white uppercase tracking-wider">
                Músicas Tocadas Recentemente
              </h3>
            </div>
            <button 
              onClick={() => setShowHistory(false)}
              className="p-1 rounded-full hover:bg-white/5 text-neutral-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 max-h-[300px] overflow-y-auto pr-1 custom-scrollbar">
            {historico.length === 0 ? (
              <div className="col-span-full text-center py-6 text-xs text-neutral-500 italic">
                Nenhuma música registrada no histórico ainda.
              </div>
            ) : (
              historico.map((track) => (
                <div 
                  key={track.id} 
                  className="flex items-center space-x-3 p-2 rounded-xl hover:bg-white/5 transition-colors border border-white/5"
                >
                  <img 
                    src={track.capa_url} 
                    alt={track.titulo} 
                    className="w-11 h-11 rounded-lg object-cover bg-neutral-950 flex-shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <h4 className="font-bold text-xs text-white truncate">{track.titulo}</h4>
                    <p className="text-[10px] text-neutral-400 truncate">{track.artista}</p>
                    <span className="text-[9px] text-[#00E676] font-bold mt-0.5 block">🕒 {track.tocado_em}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  )
}
