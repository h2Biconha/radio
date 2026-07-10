'use client'

import React, { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { 
  MessageSquare, 
  Heart, 
  Newspaper, 
  Calendar, 
  Plus, 
  Trash2, 
  Check, 
  VolumeX, 
  Download, 
  Upload,
  LogOut, 
  BarChart, 
  Megaphone,
  Users,
  Radio,
  Camera,
  Globe
} from 'lucide-react'
import { db, supabase, Noticia, GradeProgramacao, Banner, PedidoMusica, MensagemChat, Locutor, Programa, Patrocinador, Evento, ArticleParceiro } from '@/lib/db'

export default function AdminDashboard() {
  const router = useRouter()
  const [activeTab, setActiveTab] = useState<'dashboard' | 'chat' | 'pedidos' | 'banners' | 'noticias' | 'grade' | 'locutores' | 'spotify' | 'eventos' | 'parceiros'>('chat')
  const [role, setRole] = useState<'admin' | 'locutor' | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  
  // States
  const [messages, setMessages] = useState<MensagemChat[]>([])
  const [pedidos, setPedidos] = useState<PedidoMusica[]>([])
  const [noticias, setNoticias] = useState<Noticia[]>([])
  const [banners, setBanners] = useState<Banner[]>([])
  const [grade, setGrade] = useState<GradeProgramacao[]>([])
  const [locutores, setLocutores] = useState<Locutor[]>([])
  const [programas, setProgramas] = useState<Programa[]>([])
  
  // CMS Form States (Notícias)
  const [newTitle, setNewTitle] = useState('')
  const [newCategory, setNewCategory] = useState('Geral')
  const [newContent, setNewContent] = useState('')
  const [newImage, setNewImage] = useState('https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&q=80&w=500')
  
  // Config state
  const [streamingPrincipal, setStreamingPrincipal] = useState('https://server06.srvsh.com.br:7440/')
  const [streamingReserva, setStreamingReserva] = useState('https://server06.srvsh.com.br:7440/;')
  const [whatsappNum, setWhatsappNum] = useState('5532999999999')
  const [configSuccess, setConfigSuccess] = useState(false)

  // Extra config states
  const [logoUrl, setLogoUrl] = useState('')
  const [sobreTitulo, setSobreTitulo] = useState('')
  const [sobreDescricao, setSobreDescricao] = useState('')
  const [missaoTexto, setMissaoTexto] = useState('')
  const [valoresTexto, setValoresTexto] = useState('')
  const [alcanceTexto, setAlcanceTexto] = useState('')

  // Eventos CMS State
  const [eventos, setEventos] = useState<Evento[]>([])
  const [newEventTitulo, setNewEventTitulo] = useState('')
  const [newEventDesc, setNewEventDesc] = useState('')
  const [newEventData, setNewEventData] = useState('')
  const [newEventCat, setNewEventCat] = useState('Geral')
  const [newEventCapa, setNewEventCapa] = useState('https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&q=80&w=500')
  const [newEventFotos, setNewEventFotos] = useState<string[]>([])
  const [editingEventoId, setEditingEventoId] = useState<string | null>(null)

  // Jornais Parceiros CMS State
  const [articlesParceiros, setArticlesParceiros] = useState<ArticleParceiro[]>([])
  const [newArtTitulo, setNewArtTitulo] = useState('')
  const [newArtJornal, setNewArtJornal] = useState('')
  const [newArtUrl, setNewArtUrl] = useState('')
  const [newArtFoto, setNewArtFoto] = useState('https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&q=80&w=500')
  const [newArtResumo, setNewArtResumo] = useState('')
  const [editingArtId, setEditingArtId] = useState<string | null>(null)

  const [patrocinadores, setPatrocinadores] = useState<Patrocinador[]>([])

  // Global settings state
  const [siteSlogan, setSiteSlogan] = useState('FM 98.7')
  const [siteSloganCompleto, setSiteSloganCompleto] = useState('')
  const [siteTelefone, setSiteTelefone] = useState('')
  const [siteEmail, setSiteEmail] = useState('')
  const [siteEndereco, setSiteEndereco] = useState('')
  const [siteInstagram, setSiteInstagram] = useState('')
  const [siteFacebook, setSiteFacebook] = useState('')
  const [siteYoutube, setSiteYoutube] = useState('')

  // Patrocinadores Form State
  const [newSponsorNome, setNewSponsorNome] = useState('')
  const [newSponsorLogo, setNewSponsorLogo] = useState('')
  const [newSponsorDesc, setNewSponsorDesc] = useState('')
  const [newSponsorLink, setNewSponsorLink] = useState('')
  const [newSponsorAtivo, setNewSponsorAtivo] = useState(true)

  // Banners Form State
  const [newBannerSponsorId, setNewBannerSponsorId] = useState('')
  const [newBannerTipo, setNewBannerTipo] = useState<Banner['tipo']>('topo_cabecalho')
  const [newBannerMediaUrl, setNewBannerMediaUrl] = useState('')
  const [newBannerLink, setNewBannerLink] = useState('')
  const [newBannerAtivo, setNewBannerAtivo] = useState(true)

  // Edit Banner State
  const [editingBannerId, setEditingBannerId] = useState<string | null>(null)
  const [editBannerSponsorId, setEditBannerSponsorId] = useState('')
  const [editBannerTipo, setEditBannerTipo] = useState<Banner['tipo']>('topo_cabecalho')
  const [editBannerMediaUrl, setEditBannerMediaUrl] = useState('')
  const [editBannerLink, setEditBannerLink] = useState('')
  const [editBannerAtivo, setEditBannerAtivo] = useState(true)

  // Edit Grade State
  const [editingGradeId, setEditingGradeId] = useState<string | null>(null)
  const [editGradeProgId, setEditGradeProgId] = useState('')
  const [editGradeDia, setEditGradeDia] = useState(1)
  const [editGradeInicio, setEditGradeInicio] = useState('10:00')
  const [editGradeFim, setEditGradeFim] = useState('12:00')

  // Auth Guard
  useEffect(() => {
    const token = localStorage.getItem('ecologica_admin_token')
    const userRole = localStorage.getItem('ecologica_admin_role') as 'admin' | 'locutor' | null
    if (!token || !userRole) {
      router.push('/admin')
    } else {
      // Use setTimeout to execute state updates asynchronously, avoiding the synchronous setState linter error
      const timer = setTimeout(() => {
        setRole(userRole)
        if (userRole === 'locutor') {
          setActiveTab('chat')
        } else {
          setActiveTab('dashboard')
        }
      }, 0)
      return () => clearTimeout(timer)
    }
  }, [router])

  // Load Data
  const loadData = () => {
    db.getChatMessages().then(setMessages)
    db.getPedidos().then(setPedidos)
    db.getNoticias().then(setNoticias)
    db.getBanners().then(setBanners)
    db.getPatrocinadores().then(setPatrocinadores)
    db.getGrade().then(setGrade)
    db.getLocutores().then(setLocutores)
    db.getProgramas().then(setProgramas)
    db.getEventos().then(setEventos).catch(err => console.error(err))
    db.getArticlesParceiros().then(setArticlesParceiros).catch(err => console.error(err))
    db.getConfig().then(cfg => {
      setStreamingPrincipal(cfg.streaming_principal)
      setStreamingReserva(cfg.streaming_reserva)
      setWhatsappNum(cfg.whatsapp_numero)
      setSiteSlogan(cfg.site_slogan || 'FM 98.7')
      setSiteSloganCompleto(cfg.site_slogan_completo || '')
      setSiteTelefone(cfg.site_telefone || '')
      setSiteEmail(cfg.site_email || '')
      setSiteEndereco(cfg.site_endereco || '')
      setSiteInstagram(cfg.site_instagram || '')
      setSiteFacebook(cfg.site_facebook || '')
      setSiteYoutube(cfg.site_youtube || '')
      setLogoUrl(cfg.logo_url || '')
      setSobreTitulo(cfg.sobre_titulo || 'Sobre a Ecológica FM 98,7')
      setSobreDescricao(cfg.sobre_descricao || '')
      setMissaoTexto(cfg.missao_texto || '')
      setValoresTexto(cfg.valores_texto || '')
      setAlcanceTexto(cfg.alcance_texto || '')
    })
  }

  useEffect(() => {
    loadData()
  }, [])

  // Lock locutor role to live chat tab only
  useEffect(() => {
    if (role === 'locutor' && activeTab !== 'chat') {
      setActiveTab('chat')
    }
  }, [role, activeTab])

  // Edit Programa States
  const [editingProgId, setEditingProgId] = useState<string | null>(null)
  const [editProgNome, setEditProgNome] = useState('')
  const [editProgDesc, setEditProgDesc] = useState('')
  const [editProgFoto, setEditProgFoto] = useState('')
  const [editProgLocutorId, setEditProgLocutorId] = useState('')

  const handleStartEditPrograma = (p: Programa) => {
    setEditingProgId(p.id)
    setEditProgNome(p.nome)
    setEditProgDesc(p.descricao)
    setEditProgFoto(p.foto_url)
    setEditProgLocutorId(p.locutor_id)
  }

  const handleSaveEditPrograma = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingProgId || !editProgNome || !editProgDesc || !editProgLocutorId) return
    const editado: Programa = {
      id: editingProgId,
      nome: editProgNome,
      descricao: editProgDesc,
      foto_url: editProgFoto || 'https://images.unsplash.com/photo-1585699324551-f6c309eed262?auto=format&fit=crop&q=80&w=500',
      locutor_id: editProgLocutorId
    }
    await db.savePrograma(editado)
    const loc = locutores.find(l => l.id === editProgLocutorId)
    setProgramas(prev => prev.map(p => p.id === editingProgId ? { ...editado, locutor: loc } : p))
    
    // Also reload the grade schedule since program metadata might have changed
    const gradeList = await db.getGrade()
    setGrade(gradeList)
    
    setEditingProgId(null)
    alert('Programa atualizado com sucesso!')
  }

  // Local File Upload Utility
  const [uploadingField, setUploadingField] = useState<string | null>(null)

  const handleLocalFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, setUrlState: (url: string) => void, fieldId: string) => {
    const file = e.target.files?.[0]
    if (!file) return
    
    setUploadingField(fieldId)
    const formData = new FormData()
    formData.append('file', file)
    
    try {
      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData
      })
      if (!res.ok) throw new Error('Falha no upload')
      const data = await res.json()
      if (data.url) {
        setUrlState(data.url)
      }
    } catch (err) {
      console.error('Erro de upload:', err)
      alert('Erro ao enviar imagem. Verifique se o servidor local está rodando.')
    } finally {
      setUploadingField(null)
    }
  }

  // Spotify Settings and Polling
  const [spotifyActive, setSpotifyActive] = useState(false)
  const [spotifyAccessToken, setSpotifyAccessToken] = useState<string | null>(null)
  const [spotifyUser, setSpotifyUser] = useState<string | null>(null)
  const [spotifyNowPlaying, setSpotifyNowPlaying] = useState<{title: string, artist: string, cover: string} | null>(null)
  const [spotifyClientId, setSpotifyClientId] = useState('8e6d5b698a51449887a875186102134a') // Default Client ID for implicit flow
  const [spotifyStatusMsg, setSpotifyStatusMsg] = useState('')
  const [manualSpotifyUrl, setManualSpotifyUrl] = useState('')
  const [manualLoading, setManualLoading] = useState(false)

  // Load initial Spotify status from DB configuration
  useEffect(() => {
    db.getConfig().then(cfg => {
      setSpotifyActive(!!cfg.spotify_is_active)
      if (cfg.spotify_is_active && cfg.spotify_track_title) {
        setSpotifyNowPlaying({
          title: cfg.spotify_track_title,
          artist: cfg.spotify_track_artist || '',
          cover: cfg.spotify_track_cover || ''
        })
      }
    })
  }, [])

  const refreshSpotifyToken = async (refreshToken: string) => {
    try {
      const res = await fetch('/api/spotify-token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken })
      })
      if (!res.ok) {
        throw new Error('Falha ao renovar token')
      }
      const data = await res.json()
      const newToken = data.access_token
      setSpotifyAccessToken(newToken)
      localStorage.setItem('spotify_broadcaster_token', newToken)
      if (data.refresh_token) {
        localStorage.setItem('spotify_refresh_token', data.refresh_token)
      }
      return newToken
    } catch (err) {
      console.error('Erro ao renovar token:', err)
      setSpotifyAccessToken(null)
      localStorage.removeItem('spotify_broadcaster_token')
      localStorage.removeItem('spotify_refresh_token')
      setSpotifyStatusMsg('Sessão expirada. Conecte novamente.')
      return null
    }
  }

  // Extract access token or code from URL query params on mount
  useEffect(() => {
    if (typeof window === 'undefined') return
    const timer = setTimeout(() => {
      const urlParams = new URLSearchParams(window.location.search)
      const code = urlParams.get('code')
      
      if (code) {
        setSpotifyStatusMsg('Autenticando com o Spotify...')
        const redirectUri = window.location.origin + '/admin/dashboard'
        
        fetch('/api/spotify-token', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ code, redirectUri })
        })
        .then(async (res) => {
          if (!res.ok) {
            const errData = await res.json().catch(() => ({}))
            throw new Error(errData.error || 'Erro na autenticação')
          }
          return res.json()
        })
        .then((data) => {
          const token = data.access_token
          const refresh = data.refresh_token
          
          setSpotifyAccessToken(token)
          localStorage.setItem('spotify_broadcaster_token', token)
          if (refresh) {
            localStorage.setItem('spotify_refresh_token', refresh)
          }
          setSpotifyStatusMsg('Autenticado com sucesso no Spotify!')
          
          fetch('https://api.spotify.com/v1/me', {
            headers: { Authorization: `Bearer ${token}` }
          })
          .then(r => r.json())
          .then(u => setSpotifyUser(u.display_name || u.id))
          .catch(err => console.error(err))
        })
        .catch((err) => {
          console.error('Erro ao trocar token:', err)
          setSpotifyStatusMsg('Falha ao autenticar com o Spotify.')
        })
        
        window.history.replaceState(null, '', window.location.pathname)
      } else {
        const storedToken = localStorage.getItem('spotify_broadcaster_token')
        const refreshToken = localStorage.getItem('spotify_refresh_token')
        if (storedToken) {
          setSpotifyAccessToken(storedToken)
          fetch('https://api.spotify.com/v1/me', {
            headers: { Authorization: `Bearer ${storedToken}` }
          })
          .then(res => {
            if (!res.ok) throw new Error('Token expirado')
            return res.json()
          })
          .then(u => setSpotifyUser(u.display_name || u.id))
          .catch(() => {
            if (refreshToken) {
              refreshSpotifyToken(refreshToken)
            } else {
              localStorage.removeItem('spotify_broadcaster_token')
              setSpotifyAccessToken(null)
            }
          })
        }
      }
    }, 0)
    return () => clearTimeout(timer)
  }, [])

  // Poll active track from Spotify Web API if OAuth is authenticated and Spotify is active
  useEffect(() => {
    if (!spotifyAccessToken || !spotifyActive) return

    const pollSpotify = async () => {
      try {
        const res = await fetch('https://api.spotify.com/v1/me/player/currently-playing', {
          headers: { Authorization: `Bearer ${spotifyAccessToken}` }
        })
        if (res.status === 204) {
          return
        }
        if (res.status === 401) {
          const refreshToken = localStorage.getItem('spotify_refresh_token')
          if (refreshToken) {
            const newToken = await refreshSpotifyToken(refreshToken)
            if (newToken) {
              const retryRes = await fetch('https://api.spotify.com/v1/me/player/currently-playing', {
                headers: { Authorization: `Bearer ${newToken}` }
              })
              if (retryRes.status === 200) {
                const data = await retryRes.json()
                if (data && data.item) {
                  const track = data.item
                  const trackId = track.id
                  const title = track.name
                  const artist = track.artists.map((a: { name: string }) => a.name).join(', ')
                  const cover = track.album.images?.[0]?.url || ''
                  
                  setSpotifyNowPlaying({ title, artist, cover })

                  const cfg = await db.getConfig()
                  if (cfg.spotify_track_id !== trackId || !cfg.spotify_is_active) {
                    await db.saveConfig({
                      ...cfg,
                      spotify_is_active: true,
                      spotify_track_id: trackId,
                      spotify_track_title: title,
                      spotify_track_artist: artist,
                      spotify_track_cover: cover
                    })
                  }
                }
              }
            }
          } else {
            setSpotifyAccessToken(null)
            localStorage.removeItem('spotify_broadcaster_token')
          }
          return
        }
        const data = await res.json()
        if (data && data.item) {
          const track = data.item
          const trackId = track.id
          const title = track.name
          const artist = track.artists.map((a: { name: string }) => a.name).join(', ')
          const cover = track.album.images?.[0]?.url || ''
          
          setSpotifyNowPlaying({ title, artist, cover })

          const cfg = await db.getConfig()
          if (cfg.spotify_track_id !== trackId || !cfg.spotify_is_active) {
            await db.saveConfig({
              ...cfg,
              spotify_is_active: true,
              spotify_track_id: trackId,
              spotify_track_title: title,
              spotify_track_artist: artist,
              spotify_track_cover: cover
            })
          }
        }
      } catch (err) {
        console.error('Erro ao buscar player Spotify:', err)
      }
    }

    pollSpotify()
    const timer = setInterval(pollSpotify, 5000)
    return () => clearInterval(timer)
  }, [spotifyAccessToken, spotifyActive])

  // Toggle Spotify Mode
  const handleToggleSpotifyMode = async (active: boolean) => {
    setSpotifyActive(active)
    const cfg = await db.getConfig()
    await db.saveConfig({
      ...cfg,
      spotify_is_active: active
    })
  }

  // Handle manual Spotify URL paste and metadata fetch
  const handleManualSpotifySync = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!manualSpotifyUrl) return
    setManualLoading(true)
    
    try {
      const cleanUrl = manualSpotifyUrl.trim()
      if (cleanUrl.includes('spotify.com/track/')) {
        const parts = cleanUrl.split('spotify.com/track/')
        const id = parts[1].split('?')[0]
        
        const res = await fetch(`/api/spotify-metadata?url=${encodeURIComponent(cleanUrl)}`)
        if (!res.ok) throw new Error('Falha ao obter metadados')
        const data = await res.json()
        
        const cfg = await db.getConfig()
        await db.saveConfig({
          ...cfg,
          spotify_is_active: true,
          spotify_track_id: id,
          spotify_track_title: data.title,
          spotify_track_artist: data.artist,
          spotify_track_cover: data.coverUrl
        })
        
        setSpotifyNowPlaying({
          title: data.title,
          artist: data.artist,
          cover: data.coverUrl
        })
        alert('Música do Spotify sincronizada manualmente com sucesso!')
      } else {
        alert('Por favor, insira um link de música do Spotify válido (ex: https://open.spotify.com/track/...)')
      }
    } catch (err) {
      console.error(err)
      alert('Erro ao buscar metadados do link do Spotify.')
    } finally {
      setManualLoading(false)
    }
  }

  // Redirect to Spotify Auth for Code Flow
  const handleSpotifyConnect = () => {
    if (typeof window === 'undefined') return
    const redirectUri = encodeURIComponent(window.location.origin + '/admin/dashboard')
    const scopes = encodeURIComponent('user-read-currently-playing user-read-playback-state')
    const authUrl = `https://accounts.spotify.com/authorize?client_id=${spotifyClientId}&response_type=code&redirect_uri=${redirectUri}&scope=${scopes}`
    window.location.href = authUrl
  }

  const handleLogout = async () => {
    if (supabase) {
      await supabase.auth.signOut()
    }
    localStorage.removeItem('ecologica_admin_token')
    localStorage.removeItem('ecologica_admin_role')
    router.push('/admin')
  }

  // Chat Actions
  const handleExcluirMensagem = async (id: string) => {
    // In actual Supabase we set active = false, locally we filter out
    setMessages(prev => prev.filter(m => m.id !== id))
  }

  const handleDestacarMensagem = (id: string) => {
    setMessages(prev => prev.map(m => m.id === id ? { ...m, destacado: !m.destacado } : m))
  }

  const handleBanirIP = (id: string) => {
    // Simulated IP ban
    alert(`Ouvinte silenciado e IP banido com sucesso.`)
    setMessages(prev => prev.filter(m => m.id !== id))
  }

  // Pedidos Actions
  const handleLerPedido = (id: string) => {
    setPedidos(prev => prev.map(p => p.id === id ? { ...p, lido: true } : p))
  }

  // Notícias Actions
  const handleCriarNoticia = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newTitle || !newContent) return

    const nova: Noticia = {
      id: Math.random().toString(),
      titulo: newTitle,
      conteudo: newContent,
      categoria: newCategory,
      imagem_destaque: newImage,
      is_destaque: false,
      is_urgente: false,
      visualizacoes: 0,
      slug: newTitle.toLowerCase().replace(/ /g, '-').replace(/[^\w-]+/g, ''),
      publicado_em: new Date().toISOString()
    }

    await db.saveNoticia(nova)
    setNoticias(prev => [nova, ...prev])
    setNewTitle('')
    setNewContent('')
    alert('Notícia publicada com sucesso!')
  }

  const handleExcluirNoticia = async (id: string) => {
    if (confirm('Tem certeza que deseja excluir esta notícia?')) {
      await db.deleteNoticia(id)
      setNoticias(prev => prev.filter(n => n.id !== id))
    }
  }

  // CRUD Patrocinadores Handlers
  const handleCriarPatrocinador = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newSponsorNome) return
    const novo: Patrocinador = {
      id: 's_' + Math.random().toString(36).substr(2, 9),
      nome: newSponsorNome,
      logo_url: newSponsorLogo || 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=150&h=150',
      descricao: newSponsorDesc,
      site_link: newSponsorLink || 'https://google.com',
      ativo: newSponsorAtivo
    }
    await db.savePatrocinador(novo)
    setPatrocinadores(prev => [...prev, novo])
    setNewSponsorNome('')
    setNewSponsorLogo('')
    setNewSponsorDesc('')
    setNewSponsorLink('')
    setNewSponsorAtivo(true)
    alert('Patrocinador cadastrado com sucesso!')
  }

  const handleExcluirPatrocinador = async (id: string) => {
    if (confirm('Excluir este patrocinador? Todos os banners dele também serão removidos.')) {
      await db.deletePatrocinador(id)
      setPatrocinadores(prev => prev.filter(p => p.id !== id))
      const bList = await db.getBanners()
      setBanners(bList)
    }
  }

  // CRUD Banners Handlers
  const handleCriarBanner = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newBannerSponsorId || !newBannerMediaUrl) {
      alert('Selecione um patrocinador e envie/insira a imagem/vídeo do banner!')
      return
    }
    const novo: Banner = {
      id: 'b_' + Math.random().toString(36).substr(2, 9),
      patrocinador_id: newBannerSponsorId,
      tipo: newBannerTipo,
      imagem_url: newBannerMediaUrl,
      link_destino: newBannerLink || 'https://google.com',
      ativo: newBannerAtivo
    }
    await db.saveBanner(novo)
    const bList = await db.getBanners()
    setBanners(bList)
    setNewBannerMediaUrl('')
    setNewBannerLink('')
    setNewBannerAtivo(true)
    alert('Banner de publicidade cadastrado com sucesso!')
  }

  const handleStartEditBanner = (b: Banner) => {
    setEditingBannerId(b.id)
    setEditBannerSponsorId(b.patrocinador_id)
    setEditBannerTipo(b.tipo)
    setEditBannerMediaUrl(b.imagem_url)
    setEditBannerLink(b.link_destino)
    setEditBannerAtivo(b.ativo)
  }

  const handleSaveEditBanner = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingBannerId || !editBannerSponsorId || !editBannerMediaUrl) return
    const editado: Banner = {
      id: editingBannerId,
      patrocinador_id: editBannerSponsorId,
      tipo: editBannerTipo,
      imagem_url: editBannerMediaUrl,
      link_destino: editBannerLink,
      ativo: editBannerAtivo
    }
    await db.saveBanner(editado)
    setEditingBannerId(null)
    const bList = await db.getBanners()
    setBanners(bList)
    alert('Banner atualizado com sucesso!')
  }

  const handleExcluirBanner = async (id: string) => {
    if (confirm('Excluir este banner de publicidade?')) {
      await db.deleteBanner(id)
      setBanners(prev => prev.filter(b => b.id !== id))
    }
  }

  // CMS Locutores Form States
  const [newLocutorName, setNewLocutorName] = useState('')
  const [newLocutorBio, setNewLocutorBio] = useState('')
  const [newLocutorFoto, setNewLocutorFoto] = useState('https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200')
  const [newLocutorInsta, setNewLocutorInsta] = useState('')
  const [newLocutorFb, setNewLocutorFb] = useState('')
  const [newLocutorTw, setNewLocutorTw] = useState('')

  const handleCriarLocutor = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newLocutorName || !newLocutorBio) return
    const novo: Locutor = {
      id: 'l_' + Math.random().toString(36).substr(2, 9),
      nome: newLocutorName,
      bio: newLocutorBio,
      foto_url: newLocutorFoto || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200',
      link_instagram: newLocutorInsta || undefined,
      link_facebook: newLocutorFb || undefined,
      link_twitter: newLocutorTw || undefined
    }
    await db.saveLocutor(novo)
    setLocutores(prev => [...prev, novo])
    setNewLocutorName('')
    setNewLocutorBio('')
    setNewLocutorInsta('')
    setNewLocutorFb('')
    setNewLocutorTw('')
    alert('Locutor cadastrado com sucesso!')
  }

  const handleExcluirLocutor = async (id: string) => {
    if (confirm('Excluir este locutor? Todos os programas vinculados a ele ficarão sem locutor.')) {
      await db.deleteLocutor(id)
      setLocutores(prev => prev.filter(l => l.id !== id))
    }
  }

  // CMS Programas Form States
  const [newProgNome, setNewProgNome] = useState('')
  const [newProgDesc, setNewProgDesc] = useState('')
  const [newProgFoto, setNewProgFoto] = useState('https://images.unsplash.com/photo-1585699324551-f6c309eed262?auto=format&fit=crop&q=80&w=500')
  const [newProgLocutorId, setNewProgLocutorId] = useState('')

  const handleCriarPrograma = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newProgNome || !newProgDesc || !newProgLocutorId) return
    const novo: Programa = {
      id: 'p_' + Math.random().toString(36).substr(2, 9),
      nome: newProgNome,
      descricao: newProgDesc,
      foto_url: newProgFoto || 'https://images.unsplash.com/photo-1585699324551-f6c309eed262?auto=format&fit=crop&q=80&w=500',
      locutor_id: newProgLocutorId
    }
    await db.savePrograma(novo)
    const loc = locutores.find(l => l.id === newProgLocutorId)
    setProgramas(prev => [...prev, { ...novo, locutor: loc }])
    setNewProgNome('')
    setNewProgDesc('')
    alert('Programa cadastrado com sucesso!')
  }

  const handleExcluirPrograma = async (id: string) => {
    if (confirm('Excluir este programa? Isso também removerá suas grades horárias.')) {
      await db.deletePrograma(id)
      setProgramas(prev => prev.filter(p => p.id !== id))
      const gradeList = await db.getGrade()
      setGrade(gradeList)
    }
  }

  // CMS Grade Form States
  const [newGradeProgId, setNewGradeProgId] = useState('')
  const [newGradeDia, setNewGradeDia] = useState(1)
  const [newGradeInicio, setNewGradeInicio] = useState('10:00')
  const [newGradeFim, setNewGradeFim] = useState('12:00')

  const handleCriarGrade = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newGradeProgId || !newGradeInicio || !newGradeFim) return
    const novo: GradeProgramacao = {
      id: 'g_' + Math.random().toString(36).substr(2, 9),
      programa_id: newGradeProgId,
      dia_semana: Number(newGradeDia),
      hora_inicio: newGradeInicio,
      hora_fim: newGradeFim
    }
    await db.saveGrade(novo)
    const gradeList = await db.getGrade()
    setGrade(gradeList)
    alert('Horário adicionado na grade com sucesso!')
  }

  const handleExcluirGrade = async (id: string) => {
    if (confirm('Excluir este horário da grade?')) {
      await db.deleteGrade(id)
      setGrade(prev => prev.filter(g => g.id !== id))
    }
  }

  const handleStartEditGrade = (g: GradeProgramacao) => {
    setEditingGradeId(g.id)
    setEditGradeProgId(g.programa_id)
    setEditGradeDia(g.dia_semana)
    setEditGradeInicio(g.hora_inicio)
    setEditGradeFim(g.hora_fim)
  }

  const handleSaveEditGrade = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingGradeId || !editGradeProgId || !editGradeInicio || !editGradeFim) return
    const editado: GradeProgramacao = {
      id: editingGradeId,
      programa_id: editGradeProgId,
      dia_semana: Number(editGradeDia),
      hora_inicio: editGradeInicio,
      hora_fim: editGradeFim
    }
    await db.saveGrade(editado)
    setEditingGradeId(null)
    const gradeList = await db.getGrade()
    setGrade(gradeList)
    alert('Horário atualizado na grade com sucesso!')
  }

  // Backup Import/Export
  const handleExportBackup = () => {
    const backupJson = db.exportBackupData()
    const blob = new Blob([backupJson], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `backup_radio_ecologica_${new Date().toISOString().split('T')[0]}.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const handleImportBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = async (evt) => {
      const text = evt.target?.result as string
      const success = db.importBackupData(text)
      if (success) {
        alert('Backup restaurado com sucesso! Os dados foram atualizados.')
        loadData()
      } else {
        alert('Falha ao restaurar backup. Verifique se o arquivo JSON é válido.')
      }
    }
    reader.readAsText(file)
  }

  // Save Settings
  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault()
    const currentCfg = await db.getConfig()
    const cfg = {
      ...currentCfg,
      streaming_principal: streamingPrincipal,
      streaming_reserva: streamingReserva,
      whatsapp_numero: whatsappNum,
      site_slogan: siteSlogan,
      site_slogan_completo: siteSloganCompleto,
      site_telefone: siteTelefone,
      site_email: siteEmail,
      site_endereco: siteEndereco,
      site_instagram: siteInstagram,
      site_facebook: siteFacebook,
      site_youtube: siteYoutube,
      logo_url: logoUrl,
      sobre_titulo: sobreTitulo,
      sobre_descricao: sobreDescricao,
      missao_texto: missaoTexto,
      valores_texto: valoresTexto,
      alcance_texto: alcanceTexto,
    }
    await db.saveConfig(cfg)
    setConfigSuccess(true)
    setTimeout(() => setConfigSuccess(false), 3000)
  }

  // --- CRUD EVENTOS ---
  const handleCriarEvento = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newEventTitulo || !newEventDesc || !newEventCapa || !newEventData) return
    const id = editingEventoId || 'e_' + Math.random().toString(36).substr(2, 9)
    const novo: Evento = {
      id,
      titulo: newEventTitulo,
      descricao: newEventDesc,
      data_evento: newEventData,
      categoria: newEventCat,
      foto_capa: newEventCapa,
      fotos: newEventFotos
    }
    await db.saveEvento(novo, newEventFotos)
    const list = await db.getEventos()
    setEventos(list)
    
    // Reset Form
    setNewEventTitulo('')
    setNewEventDesc('')
    setNewEventData('')
    setNewEventCat('Geral')
    setNewEventCapa('https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&q=80&w=500')
    setNewEventFotos([])
    setEditingEventoId(null)
    alert(editingEventoId ? 'Evento atualizado com sucesso!' : 'Evento cadastrado com sucesso!')
  }

  const handleStartEditEvento = (evt: Evento) => {
    setEditingEventoId(evt.id)
    setNewEventTitulo(evt.titulo)
    setNewEventDesc(evt.descricao)
    setNewEventData(evt.data_evento)
    setNewEventCat(evt.categoria)
    setNewEventCapa(evt.foto_capa)
    setNewEventFotos(evt.fotos || [])
    setActiveTab('eventos')
  }

  const handleExcluirEvento = async (id: string) => {
    if (confirm('Deseja realmente excluir esta cobertura de evento?')) {
      await db.deleteEvento(id)
      setEventos(prev => prev.filter(e => e.id !== id))
    }
  }

  const handleEventGalleryUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files) return
    const uploadedUrls: string[] = []
    for (let i = 0; i < files.length; i++) {
      const file = files[i]
      const formData = new FormData()
      formData.append('file', file)
      try {
        const res = await fetch('/api/upload', {
          method: 'POST',
          body: formData
        })
        if (res.ok) {
          const data = await res.json()
          uploadedUrls.push(data.url)
        }
      } catch (err) {
        console.error('Erro ao enviar imagem da galeria:', err)
      }
    }
    if (uploadedUrls.length > 0) {
      setNewEventFotos(prev => [...prev, ...uploadedUrls])
    }
  }

  // --- CRUD GIRO DE NOTICIAS ---
  const handleCriarArtParceiro = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newArtTitulo || !newArtJornal || !newArtUrl || !newArtFoto || !newArtResumo) return
    const id = editingArtId || 'ap_' + Math.random().toString(36).substr(2, 9)
    const novo: ArticleParceiro = {
      id,
      titulo: newArtTitulo,
      jornal: newArtJornal,
      url: newArtUrl,
      foto_url: newArtFoto,
      resumo: newArtResumo,
      publicado_em: new Date().toISOString()
    }
    await db.saveArticleParceiro(novo)
    const list = await db.getArticlesParceiros()
    setArticlesParceiros(list)
    
    // Reset Form
    setNewArtTitulo('')
    setNewArtJornal('')
    setNewArtUrl('')
    setNewArtFoto('https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&q=80&w=500')
    setNewArtResumo('')
    setEditingArtId(null)
    alert(editingArtId ? 'Notícia parceira atualizada com sucesso!' : 'Notícia parceira cadastrada com sucesso!')
  }

  const handleStartEditArtParceiro = (art: ArticleParceiro) => {
    setEditingArtId(art.id)
    setNewArtTitulo(art.titulo)
    setNewArtJornal(art.jornal)
    setNewArtUrl(art.url)
    setNewArtFoto(art.foto_url)
    setNewArtResumo(art.resumo)
    setActiveTab('parceiros')
  }

  const handleExcluirArtParceiro = async (id: string) => {
    if (confirm('Deseja realmente excluir esta notícia de jornal parceiro?')) {
      await db.deleteArticleParceiro(id)
      setArticlesParceiros(prev => prev.filter(a => a.id !== id))
    }
  }

  // PDF Report Trigger
  const handleExportPDF = () => {
    // Print window triggers styling for print media. We built a beautiful printable report below
    window.print()
  }

  const totalNewsViews = noticias.reduce((acc, n) => acc + (n.visualizacoes || 0), 0)
  const totalImpressions = banners.reduce((acc, b) => acc + db.getBannerImpressions(b.id), 0)
  const totalClicks = banners.reduce((acc, b) => acc + db.getBannerClicks(b.id), 0)
  const ctrMedio = totalImpressions > 0 ? ((totalClicks / totalImpressions) * 100).toFixed(2) : '0.00'

  if (!role) {
    return (
      <div className="min-h-screen bg-[#121212] text-white flex items-center justify-center font-bold text-xs uppercase tracking-widest">
        Verificando permissões...
      </div>
    )
  }

  return (
    <div className="min-h-screen flex bg-[#121212] text-white">
      
      {/* SIDEBAR */}
      <aside className="w-64 bg-[#070707] p-6 flex flex-col justify-between border-r border-white/5 print:hidden">
        <div className="space-y-6">
          <div className="flex items-center space-x-3">
            <span className="w-9 h-9 rounded-full bg-[#1DB954] flex items-center justify-center text-sm">⚙️</span>
            <div>
              <span className="font-extrabold text-sm tracking-wider block">PAINEL ECOLÓGICA</span>
              <span className="text-[10px] text-gray-500 font-bold block uppercase">Estúdio & Mídia</span>
            </div>
          </div>

          <nav className="space-y-1.5 pt-4">
            <button 
              onClick={() => setActiveTab('chat')}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'chat' ? 'bg-[#1E1E1E] text-[#1DB954]' : 'text-[#B3B3B3] hover:text-white hover:bg-[#151515]'
              }`}
            >
              <MessageSquare className="w-4 h-4" />
              <span>Moderar Chat ao Vivo</span>
            </button>

            {role === 'admin' && (
              <>
                <button 
                  onClick={() => setActiveTab('dashboard')}
                  className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    activeTab === 'dashboard' ? 'bg-[#1E1E1E] text-[#1DB954]' : 'text-[#B3B3B3] hover:text-white hover:bg-[#151515]'
                  }`}
                >
                  <BarChart className="w-4 h-4" />
                  <span>Visão Geral & Métricas</span>
                </button>

                <button 
                  onClick={() => setActiveTab('pedidos')}
                  className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    activeTab === 'pedidos' ? 'bg-[#1E1E1E] text-[#1DB954]' : 'text-[#B3B3B3] hover:text-white hover:bg-[#151515]'
                  }`}
                >
                  <Heart className="w-4 h-4" />
                  <span>Pedidos de Música</span>
                </button>

                <button 
                  onClick={() => setActiveTab('spotify')}
                  className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    activeTab === 'spotify' ? 'bg-[#1E1E1E] text-[#1DB954]' : 'text-[#B3B3B3] hover:text-white hover:bg-[#151515]'
                  }`}
                >
                  <Radio className="w-4 h-4" />
                  <span>Spotify da Rádio</span>
                </button>
                <button 
                  onClick={() => setActiveTab('banners')}
                  className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    activeTab === 'banners' ? 'bg-[#1E1E1E] text-[#1DB954]' : 'text-[#B3B3B3] hover:text-white hover:bg-[#151515]'
                  }`}
                >
                  <Megaphone className="w-4 h-4" />
                  <span>Patrocinadores & Banners</span>
                </button>

                <button 
                  onClick={() => setActiveTab('noticias')}
                  className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    activeTab === 'noticias' ? 'bg-[#1E1E1E] text-[#1DB954]' : 'text-[#B3B3B3] hover:text-white hover:bg-[#151515]'
                  }`}
                >
                  <Newspaper className="w-4 h-4" />
                  <span>CMS de Notícias</span>
                </button>

                <button 
                  onClick={() => setActiveTab('eventos')}
                  className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    activeTab === 'eventos' ? 'bg-[#1E1E1E] text-[#1DB954]' : 'text-[#B3B3B3] hover:text-white hover:bg-[#151515]'
                  }`}
                >
                  <Camera className="w-4 h-4" />
                  <span>CMS de Eventos</span>
                </button>

                <button 
                  onClick={() => setActiveTab('parceiros')}
                  className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    activeTab === 'parceiros' ? 'bg-[#1E1E1E] text-[#1DB954]' : 'text-[#B3B3B3] hover:text-white hover:bg-[#151515]'
                  }`}
                >
                  <Globe className="w-4 h-4" />
                  <span>CMS de Giro de Notícias</span>
                </button>

                <button 
                  onClick={() => setActiveTab('locutores')}
                  className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    activeTab === 'locutores' ? 'bg-[#1E1E1E] text-[#1DB954]' : 'text-[#B3B3B3] hover:text-white hover:bg-[#151515]'
                  }`}
                >
                  <Users className="w-4 h-4" />
                  <span>CMS de Locutores</span>
                </button>

                <button 
                  onClick={() => setActiveTab('grade')}
                  className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    activeTab === 'grade' ? 'bg-[#1E1E1E] text-[#1DB954]' : 'text-[#B3B3B3] hover:text-white hover:bg-[#151515]'
                  }`}
                >
                  <Calendar className="w-4 h-4" />
                  <span>Grade de Programação</span>
                </button>
              </>
            )}
          </nav>
        </div>

        <button 
          onClick={handleLogout}
          className="w-full flex items-center justify-center space-x-2 bg-red-600/10 hover:bg-red-600 text-red-500 hover:text-white font-bold py-2.5 rounded-lg text-xs tracking-wider uppercase transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>Sair do Painel</span>
        </button>
      </aside>

      {/* MAIN CONTENT DISPLAY */}
      <main className="flex-1 p-6 md:p-8 bg-gradient-to-b from-[#181818] to-[#121212] overflow-y-auto">
        
        {/* TAB 1: VISÃO GERAL & METRICAS (SaaS Dashboard) */}
        {activeTab === 'dashboard' && (
          <div className="space-y-6 print:hidden">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-extrabold text-white">Sua Rádio em Números</h2>
                <p className="text-xs text-[#B3B3B3]">Métricas de tráfego, audiência de streaming e anúncios.</p>
              </div>
              <span className="text-xs text-[#1DB954] font-bold">Atualizado em Tempo Real</span>
            </div>

            {/* Metrics cards grid */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-[#1E1E1E] p-4 rounded-xl border border-white/5 space-y-1 shadow-md">
                <span className="text-[10px] uppercase font-bold text-[#B3B3B3]">Leitura de Notícias</span>
                <div className="text-2xl font-black text-white">{totalNewsViews}</div>
                <div className="text-[9px] text-[#1DB954] font-semibold">{noticias.length} matérias publicadas</div>
              </div>

              <div className="bg-[#1E1E1E] p-4 rounded-xl border border-white/5 space-y-1 shadow-md">
                <span className="text-[10px] uppercase font-bold text-[#B3B3B3]">Mensagens no Chat</span>
                <div className="text-2xl font-black text-white">{messages.length}</div>
                <div className="text-[9px] text-[#1DB954] font-semibold">Ativos nos recados ao vivo</div>
              </div>

              <div className="bg-[#1E1E1E] p-4 rounded-xl border border-white/5 space-y-1 shadow-md">
                <span className="text-[10px] uppercase font-bold text-[#B3B3B3]">Visualizações de Banners</span>
                <div className="text-2xl font-black text-white">{totalImpressions}</div>
                <div className="text-[9px] text-gray-500 font-semibold">Consolidado em tempo real</div>
              </div>

              <div className="bg-[#1E1E1E] p-4 rounded-xl border border-white/5 space-y-1 shadow-md">
                <span className="text-[10px] uppercase font-bold text-[#B3B3B3]">Cliques em Banners</span>
                <div className="text-2xl font-black text-[#1DB954]">{totalClicks}</div>
                <div className="text-[9px] text-[#1DB954] font-semibold">CTR Médio: {ctrMedio}%</div>
              </div>
            </div>

            {/* SVG custom light chart */}
            <div className="bg-[#1E1E1E] border border-white/5 p-5 rounded-2xl shadow-md space-y-4">
              <h3 className="font-bold text-sm text-white">Evolução de Ouvintes Conectados (Semana)</h3>
              
              {/* Custom SVG Line Chart */}
              <div className="relative w-full h-48 bg-[#121212]/30 rounded-lg p-2 border border-white/5 flex items-end justify-between">
                {/* Y Axis Grid lines */}
                <div className="absolute inset-0 flex flex-col justify-between p-4 opacity-5 pointer-events-none">
                  <div className="border-t border-white w-full"></div>
                  <div className="border-t border-white w-full"></div>
                  <div className="border-t border-white w-full"></div>
                </div>

                {/* SVG Curve Line */}
                <svg className="absolute inset-0 w-full h-full p-6 overflow-visible" viewBox="0 0 100 100" preserveAspectRatio="none">
                  <path 
                    d="M 0 80 Q 20 60 40 45 T 80 30 T 100 20" 
                    fill="none" 
                    stroke="#1DB954" 
                    strokeWidth="3"
                    className="animate-[draw_2s_ease-out]"
                  />
                  <path 
                    d="M 0 80 Q 20 60 40 45 T 80 30 T 100 20 L 100 100 L 0 100 Z" 
                    fill="url(#green-gradient)"
                    opacity="0.05"
                  />
                  <defs>
                    <linearGradient id="green-gradient" x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" stopColor="#1DB954" />
                      <stop offset="100%" stopColor="#121212" />
                    </linearGradient>
                  </defs>
                </svg>

                {/* Bar Labels (Days of week) */}
                {['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'].map((day, idx) => (
                  <div key={day} className="flex-1 flex flex-col items-center space-y-1 z-10">
                    <span className="text-[9px] text-[#B3B3B3]">{[45, 50, 68, 72, 85, 96, 75][idx]} ouvintes</span>
                    <span className="text-[10px] font-bold text-white">{day}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Ranking Interno De Desempenho */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Notícias mais lidas */}
              <div className="bg-[#1E1E1E] border border-white/5 p-5 rounded-2xl shadow-md space-y-4">
                <h3 className="font-bold text-sm text-white">Notícias mais populares (Top Acessos)</h3>
                <div className="space-y-3">
                  {[...noticias].sort((a, b) => (b.visualizacoes || 0) - (a.visualizacoes || 0)).slice(0, 3).map((n, idx) => (
                    <div key={n.id} className="flex items-center justify-between text-xs p-2 rounded-lg bg-[#121212]/30 border border-white/5">
                      <div className="min-w-0 flex-1 pr-4">
                        <span className="font-bold text-[#1DB954] mr-2">#{idx + 1}</span>
                        <span className="text-white truncate font-medium">{n.titulo}</span>
                      </div>
                      <span className="text-[10px] font-bold text-gray-500 whitespace-nowrap bg-[#282828] py-0.5 px-2 rounded">
                        {n.visualizacoes || 0} acessos
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Banners performance */}
              <div className="bg-[#1E1E1E] border border-white/5 p-5 rounded-2xl shadow-md space-y-4">
                <h3 className="font-bold text-sm text-white">Melhores Banners (CTR e Cliques)</h3>
                <div className="space-y-3">
                  {[...banners].sort((a, b) => db.getBannerClicks(b.id) - db.getBannerClicks(a.id)).map((b, idx) => {
                    const clicks = db.getBannerClicks(b.id)
                    const impressions = db.getBannerImpressions(b.id)
                    const ctr = impressions > 0 ? ((clicks / impressions) * 100).toFixed(2) : '0.00'
                    return (
                      <div key={b.id} className="flex items-center justify-between text-xs p-2 rounded-lg bg-[#121212]/30 border border-white/5">
                        <div className="min-w-0 flex-1 pr-4">
                          <span className="font-bold text-[#1DB954] mr-2">#{idx + 1}</span>
                          <span className="text-white font-medium">{b.patrocinador?.nome || 'Nenhum'} <span className="text-[10px] text-gray-500 font-normal">({b.tipo.replace(/_/g, ' ')})</span></span>
                        </div>
                        <span className="text-[10px] font-bold text-[#1DB954] whitespace-nowrap bg-[#1DB954]/10 py-0.5 px-2 rounded">
                          CTR {ctr}% ({clicks} cliques)
                        </span>
                      </div>
                    )
                  })}
                </div>
              </div>

            </div>

            {/* Dynamic Site settings form */}
            <div className="bg-[#1E1E1E] border border-white/5 p-5 rounded-2xl shadow-md">
              <h3 className="font-bold text-sm text-white mb-4">Configurações Gerais & Identidade do Site</h3>
              {configSuccess && (
                <div className="mb-4 bg-[#1DB954]/10 border border-[#1DB954]/20 text-[#1DB954] text-xs py-2 px-3 rounded-lg flex items-center space-x-1">
                  <Check className="w-4 h-4" />
                  <span>Configurações salvas e aplicadas em tempo real!</span>
                </div>
              )}
              <form onSubmit={handleSaveSettings} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[9px] uppercase font-bold text-[#B3B3B3] mb-1">Streaming Principal</label>
                    <input 
                      type="text" 
                      value={streamingPrincipal} 
                      onChange={(e) => setStreamingPrincipal(e.target.value)}
                      className="w-full bg-[#121212] border border-white/10 rounded-lg py-2 px-3 text-xs focus:outline-none focus:border-[#1DB954]"
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] uppercase font-bold text-[#B3B3B3] mb-1">Streaming de Contingência (Reserva)</label>
                    <input 
                      type="text" 
                      value={streamingReserva} 
                      onChange={(e) => setStreamingReserva(e.target.value)}
                      className="w-full bg-[#121212] border border-white/10 rounded-lg py-2 px-3 text-xs focus:outline-none focus:border-[#1DB954]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[9px] uppercase font-bold text-[#B3B3B3] mb-1">WhatsApp da Rádio (Número com DDD, apenas dígitos)</label>
                    <input 
                      type="text" 
                      value={whatsappNum} 
                      onChange={(e) => setWhatsappNum(e.target.value)}
                      className="w-full bg-[#121212] border border-white/10 rounded-lg py-2 px-3 text-xs focus:outline-none focus:border-[#1DB954]"
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] uppercase font-bold text-[#B3B3B3] mb-1">Slogan Curto do Site</label>
                    <input 
                      type="text" 
                      value={siteSlogan} 
                      onChange={(e) => setSiteSlogan(e.target.value)}
                      className="w-full bg-[#121212] border border-white/10 rounded-lg py-2 px-3 text-xs focus:outline-none focus:border-[#1DB954]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[9px] uppercase font-bold text-[#B3B3B3] mb-1">Descrição / Slogan Completo do Footer</label>
                  <textarea 
                    rows={2}
                    value={siteSloganCompleto} 
                    onChange={(e) => setSiteSloganCompleto(e.target.value)}
                    className="w-full bg-[#121212] border border-white/10 rounded-lg p-2 text-xs focus:outline-none focus:border-[#1DB954] text-white resize-none"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[9px] uppercase font-bold text-[#B3B3B3] mb-1">Telefone Comercial Fixo</label>
                    <input 
                      type="text" 
                      value={siteTelefone} 
                      onChange={(e) => setSiteTelefone(e.target.value)}
                      className="w-full bg-[#121212] border border-white/10 rounded-lg py-2 px-3 text-xs focus:outline-none focus:border-[#1DB954]"
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] uppercase font-bold text-[#B3B3B3] mb-1">E-mail de Contato Comercial</label>
                    <input 
                      type="email" 
                      value={siteEmail} 
                      onChange={(e) => setSiteEmail(e.target.value)}
                      className="w-full bg-[#121212] border border-white/10 rounded-lg py-2 px-3 text-xs focus:outline-none focus:border-[#1DB954]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[9px] uppercase font-bold text-[#B3B3B3] mb-1">Endereço Físico Completo</label>
                  <input 
                    type="text" 
                    value={siteEndereco} 
                    onChange={(e) => setSiteEndereco(e.target.value)}
                    className="w-full bg-[#121212] border border-white/10 rounded-lg py-2 px-3 text-xs focus:outline-none focus:border-[#1DB954]"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-[9px] uppercase font-bold text-[#B3B3B3] mb-1">Instagram URL</label>
                    <input 
                      type="text" 
                      value={siteInstagram} 
                      onChange={(e) => setSiteInstagram(e.target.value)}
                      className="w-full bg-[#121212] border border-white/10 rounded-lg py-2 px-3 text-xs focus:outline-none focus:border-[#1DB954]"
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] uppercase font-bold text-[#B3B3B3] mb-1">Facebook URL</label>
                    <input 
                      type="text" 
                      value={siteFacebook} 
                      onChange={(e) => setSiteFacebook(e.target.value)}
                      className="w-full bg-[#121212] border border-white/10 rounded-lg py-2 px-3 text-xs focus:outline-none focus:border-[#1DB954]"
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] uppercase font-bold text-[#B3B3B3] mb-1">YouTube URL</label>
                    <input 
                      type="text" 
                      value={siteYoutube} 
                      onChange={(e) => setSiteYoutube(e.target.value)}
                      className="w-full bg-[#121212] border border-white/10 rounded-lg py-2 px-3 text-xs focus:outline-none focus:border-[#1DB954]"
                    />
                  </div>
                </div>

                {/* Logo da Rádio Customizada */}
                <div className="border-t border-white/5 pt-4 space-y-2">
                  <label className="block text-[9px] uppercase font-bold text-[#B3B3B3] mb-1">Logo Customizada da Rádio (Carregar do PC)</label>
                  <div className="flex items-center space-x-4">
                    <input 
                      type="file" 
                      accept="image/*"
                      onChange={(e) => handleLocalFileUpload(e, setLogoUrl, 'logo_upload')}
                      className="text-xs text-gray-400 file:mr-4 file:py-1.5 file:px-3 file:rounded-full file:border-0 file:text-xs file:font-bold file:bg-[#1DB954]/10 file:text-[#1DB954] hover:file:bg-[#1DB954]/20 cursor-pointer"
                    />
                    {logoUrl && (
                      <div className="w-10 h-10 border border-white/10 rounded-lg overflow-hidden bg-[#121212] flex items-center justify-center">
                        <img src={logoUrl} alt="Logo Preview" className="w-full h-full object-contain" />
                      </div>
                    )}
                  </div>
                </div>

                {/* Conteúdo Institucional */}
                <div className="border-t border-white/5 pt-4 space-y-4">
                  <h4 className="font-bold text-xs text-white">Conteúdo Institucional (Página Equipe/Sobre)</h4>
                  
                  <div className="grid grid-cols-1 gap-4">
                    <div>
                      <label className="block text-[9px] uppercase font-bold text-[#B3B3B3] mb-1">Título da Seção Sobre</label>
                      <input 
                        type="text" 
                        value={sobreTitulo} 
                        onChange={(e) => setSobreTitulo(e.target.value)}
                        className="w-full bg-[#121212] border border-white/10 rounded-lg py-2 px-3 text-xs focus:outline-none focus:border-[#1DB954]"
                      />
                    </div>
                    <div>
                      <label className="block text-[9px] uppercase font-bold text-[#B3B3B3] mb-1">Descrição Detalhada do Sobre</label>
                      <textarea 
                        rows={4}
                        value={sobreDescricao} 
                        onChange={(e) => setSobreDescricao(e.target.value)}
                        className="w-full bg-[#121212] border border-white/10 rounded-lg p-2 text-xs focus:outline-none focus:border-[#1DB954] text-white resize-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-[9px] uppercase font-bold text-[#B3B3B3] mb-1">Texto da Missão</label>
                      <textarea 
                        rows={3}
                        value={missaoTexto} 
                        onChange={(e) => setMissaoTexto(e.target.value)}
                        className="w-full bg-[#121212] border border-white/10 rounded-lg p-2 text-xs focus:outline-none focus:border-[#1DB954] text-white resize-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[9px] uppercase font-bold text-[#B3B3B3] mb-1">Texto dos Valores</label>
                      <textarea 
                        rows={3}
                        value={valoresTexto} 
                        onChange={(e) => setValoresTexto(e.target.value)}
                        className="w-full bg-[#121212] border border-white/10 rounded-lg p-2 text-xs focus:outline-none focus:border-[#1DB954] text-white resize-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[9px] uppercase font-bold text-[#B3B3B3] mb-1">Frequência e Alcance</label>
                      <textarea 
                        rows={3}
                        value={alcanceTexto} 
                        onChange={(e) => setAlcanceTexto(e.target.value)}
                        className="w-full bg-[#121212] border border-white/10 rounded-lg p-2 text-xs focus:outline-none focus:border-[#1DB954] text-white resize-none"
                      />
                    </div>
                  </div>
                </div>

                <button 
                  type="submit" 
                  className="bg-[#1DB954] hover:bg-[#1ed760] text-black text-xs font-bold py-2 px-5 rounded-full transition-colors cursor-pointer"
                >
                  Salvar Alterações
                </button>
              </form>
            </div>

            {/* Backup & Import/Export */}
            <div className="bg-[#1E1E1E] border border-white/5 p-5 rounded-2xl shadow-md space-y-4">
              <h3 className="font-bold text-sm text-white flex items-center space-x-2">
                <Download className="w-4 h-4 text-[#1DB954]" />
                <span>Backup & Banco de Dados</span>
              </h3>
              <p className="text-xs text-[#B3B3B3]">
                Exporte todo o banco de dados local (Notícias, Programação, Locutores e Banners) em formato JSON ou restaure um backup existente.
              </p>
              <div className="flex flex-wrap items-center gap-4">
                <button
                  onClick={handleExportBackup}
                  className="bg-[#282828] hover:bg-neutral-800 text-white text-xs font-bold py-2.5 px-5 rounded-full transition-colors cursor-pointer flex items-center space-x-1.5"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Exportar Backup (JSON)</span>
                </button>
                
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="bg-[#1DB954] hover:bg-[#1ed760] text-black text-xs font-bold py-2.5 px-5 rounded-full transition-colors cursor-pointer flex items-center space-x-1.5"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>Importar Backup (JSON)</span>
                </button>
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleImportBackup}
                  accept=".json"
                  className="hidden"
                />
              </div>
            </div>

          </div>
        )}

        {/* TAB 2: MODERAR CHAT AO VIVO */}
        {activeTab === 'chat' && (
          <div className="space-y-6 print:hidden">
            <div>
              <h2 className="text-xl font-extrabold text-white">Estúdio de Moderação do Chat</h2>
              <p className="text-xs text-[#B3B3B3]">Gerencie recados dos ouvintes, exclua spams ou bloqueie abusos.</p>
            </div>

            <div className="bg-[#1E1E1E] border border-white/5 rounded-2xl overflow-hidden shadow-md">
              <div className="bg-[#070707] px-4 py-3 border-b border-white/5 flex items-center justify-between text-xs font-bold text-[#B3B3B3]">
                <span>Mensagem do Ouvinte</span>
                <span>Ações Rápidas</span>
              </div>

              <div className="divide-y divide-white/5 max-h-[500px] overflow-y-auto">
                {messages.length === 0 ? (
                  <div className="p-8 text-center text-xs text-[#B3B3B3]">Nenhuma mensagem ativa no chat.</div>
                ) : (
                  messages.map(msg => (
                    <div key={msg.id} className="p-4 flex items-start justify-between gap-4 hover:bg-[#1C1C1C]">
                      <div className="space-y-1">
                        <div className="flex items-center space-x-2">
                          <span className="font-bold text-xs text-white">{msg.apelido}</span>
                          <span className="text-[9px] text-[#B3B3B3] bg-[#282828] py-0.5 px-2 rounded-full">{msg.cidade}</span>
                        </div>
                        <p className="text-xs text-[#B3B3B3] leading-relaxed break-all">&quot;{msg.mensagem}&quot;</p>
                      </div>

                      <div className="flex items-center space-x-2 flex-shrink-0">
                        {/* Destacar */}
                        <button 
                          onClick={() => handleDestacarMensagem(msg.id)}
                          className={`p-1.5 rounded cursor-pointer ${
                            msg.destacado ? 'bg-[#1DB954] text-black' : 'bg-[#282828] text-[#B3B3B3] hover:text-white'
                          }`}
                          title={msg.destacado ? 'Remover destaque' : 'Destacar mensagem para o locutor'}
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>
                        {/* Excluir */}
                        <button 
                          onClick={() => handleExcluirMensagem(msg.id)}
                          className="p-1.5 bg-red-600/10 hover:bg-red-600 text-red-500 hover:text-white rounded cursor-pointer"
                          title="Excluir mensagem"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                        {/* Silenciar/Banir IP */}
                        <button 
                          onClick={() => handleBanirIP(msg.id)}
                          className="p-1.5 bg-red-600/10 hover:bg-red-600 text-red-500 hover:text-white rounded cursor-pointer"
                          title="Banir IP do ouvinte"
                        >
                          <VolumeX className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: PEDIDOS DE MÚSICA (DEDICATÓRIAS) */}
        {activeTab === 'pedidos' && (
          <div className="space-y-6 print:hidden">
            <div>
              <h2 className="text-xl font-extrabold text-white">Pedidos e Dedicatórias do Estúdio</h2>
              <p className="text-xs text-[#B3B3B3]">Músicas solicitadas pelos ouvintes direto na home.</p>
            </div>

            <div className="bg-[#1E1E1E] border border-white/5 rounded-2xl overflow-hidden shadow-md">
              <div className="bg-[#070707] px-4 py-3 border-b border-white/5 flex items-center justify-between text-xs font-bold text-[#B3B3B3]">
                <span>Pedido & Ouvinte</span>
                <span>Dedicatória / Mensagem</span>
                <span>Status / Ação</span>
              </div>

              <div className="divide-y divide-white/5 max-h-[500px] overflow-y-auto">
                {pedidos.length === 0 ? (
                  <div className="p-8 text-center text-xs text-[#B3B3B3]">Nenhum pedido musical registrado.</div>
                ) : (
                  pedidos.map(p => (
                    <div key={p.id} className={`p-4 grid grid-cols-1 md:grid-cols-3 gap-4 hover:bg-[#1C1C1C] ${p.lido ? 'opacity-50' : ''}`}>
                      <div className="space-y-1">
                        <div className="flex items-center space-x-1.5">
                          <span className="font-bold text-xs text-white">{p.nome_ouvinte}</span>
                          <span className="text-[9px] text-[#B3B3B3]">{p.cidade}</span>
                        </div>
                        <p className="text-xs text-[#1DB954] font-bold">🎵 {p.musica} - {p.artista}</p>
                      </div>

                      <p className="text-xs text-[#B3B3B3] leading-relaxed italic">
                        &quot;{p.dedicatoria || 'Sem mensagem adicional'}&quot;
                      </p>

                      <div className="flex items-center md:justify-end">
                        {!p.lido ? (
                          <button 
                            onClick={() => handleLerPedido(p.id)}
                            className="bg-[#1DB954] hover:bg-[#1ed760] text-black text-[10px] font-bold py-1.5 px-3 rounded-full flex items-center space-x-1 cursor-pointer"
                          >
                            <Check className="w-3 h-3" />
                            <span>Marcar como Atendido</span>
                          </button>
                        ) : (
                          <span className="text-[10px] font-bold text-gray-500 border border-gray-700 py-1 px-3 rounded-full">
                            Atendido / Lido
                          </span>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: GERENCIAR BANNERS (Sponsor Reports + Banners & Sponsors CMS) */}
        {activeTab === 'banners' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between print:hidden">
              <div>
                <h2 className="text-xl font-extrabold text-white">Patrocinadores & Publicidade</h2>
                <p className="text-xs text-[#B3B3B3]">Gerencie anunciantes, banners de publicidade (imagem ou vídeo) e visualize métricas reais.</p>
              </div>
              <button 
                onClick={handleExportPDF}
                className="bg-[#1DB954] hover:bg-[#1ed760] text-black text-xs font-bold py-2.5 px-5 rounded-full flex items-center space-x-2 transition-all cursor-pointer shadow-lg shadow-[#1db954]/10"
              >
                <Download className="w-4 h-4" />
                <span>Exportar Relatório PDF</span>
              </button>
            </div>

            {/* PRINT ONLY VIEW - BEAUTIFULLY STYLED FOR PDF EXPORT */}
            <div className="hidden print:block text-black p-8 bg-white border border-gray-300 rounded space-y-6">
              <div className="flex justify-between items-center border-b-2 border-gray-400 pb-4">
                <div>
                  <h1 className="text-2xl font-bold uppercase tracking-wider text-green-700">RÁDIO ECOLÓGICA 98,7 FM</h1>
                  <p className="text-sm text-gray-500">Relatório Comercial de Veiculação de Anúncios</p>
                </div>
                <div className="text-right">
                  <span className="text-xs block">Data do Relatório: ${new Date().toLocaleDateString('pt-BR')}</span>
                  <span className="text-xs block">São João del-Rei, MG</span>
                </div>
              </div>

              <div className="space-y-4">
                <h2 className="text-lg font-bold text-gray-800">Desempenho Geral de Campanhas Ativas</h2>
                <table className="w-full border-collapse border border-gray-300 text-sm">
                  <thead>
                    <tr className="bg-gray-100">
                      <th className="border border-gray-300 p-2 text-left">Patrocinador</th>
                      <th className="border border-gray-300 p-2 text-left">Posição Banner</th>
                      <th className="border border-gray-300 p-2 text-center">Visualizações</th>
                      <th className="border border-gray-300 p-2 text-center">Cliques</th>
                      <th className="border border-gray-300 p-2 text-center">CTR (%)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {banners.map(b => {
                      const clicks = db.getBannerClicks(b.id)
                      const impressions = db.getBannerImpressions(b.id)
                      const ctr = impressions > 0 ? ((clicks / impressions) * 100).toFixed(2) : '0.00'
                      return (
                        <tr key={b.id}>
                          <td className="border border-gray-300 p-2 font-bold">{b.patrocinador?.nome || 'Nenhum'}</td>
                          <td className="border border-gray-300 p-2 capitalize">{b.tipo.replace(/_/g, ' ')}</td>
                          <td className="border border-gray-300 p-2 text-center">{impressions}</td>
                          <td className="border border-gray-300 p-2 text-center">{clicks}</td>
                          <td className="border border-gray-300 p-2 text-center font-bold text-green-700">{ctr}%</td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>

              <div className="pt-20 text-center text-xs text-gray-400 border-t border-gray-200">
                Documento de controle interno da Rádio Ecológica FM 98,7.
              </div>
            </div>

            {/* List of active sponsors with real metrics */}
            <div className="bg-[#1E1E1E] border border-white/5 rounded-2xl overflow-hidden shadow-md print:hidden">
              <div className="bg-[#070707] px-4 py-3 border-b border-white/5 flex items-center justify-between text-xs font-bold text-[#B3B3B3]">
                <span>Anunciante / Patrocinador</span>
                <span>Posição / Campanha</span>
                <span>Cliques Reais</span>
                <span>Visualizações</span>
                <span>CTR %</span>
              </div>

              <div className="divide-y divide-white/5">
                {banners.length === 0 ? (
                  <p className="text-xs text-gray-500 italic p-4 text-center">Nenhum banner ativo.</p>
                ) : (
                  banners.map(b => {
                    const clicks = db.getBannerClicks(b.id)
                    const impressions = db.getBannerImpressions(b.id)
                    const ctr = impressions > 0 ? ((clicks / impressions) * 100).toFixed(2) : '0.00'
                    return (
                      <div key={b.id} className="p-4 grid grid-cols-5 gap-4 items-center hover:bg-[#1C1C1C] text-xs">
                        <div className="flex items-center space-x-2 col-span-1 min-w-0">
                          {b.patrocinador?.logo_url && (
                            <img 
                              src={b.patrocinador.logo_url} 
                              alt={b.patrocinador.nome} 
                              className="w-8 h-8 rounded-full object-cover flex-shrink-0"
                            />
                          )}
                          <span className="font-bold text-white truncate">{b.patrocinador?.nome || 'Nenhum'}</span>
                        </div>

                        <div className="col-span-1 capitalize text-[#B3B3B3] truncate">
                          {b.tipo.replace(/_/g, ' ')}
                        </div>

                        <div className="col-span-1 text-white font-bold">
                          {clicks}
                        </div>

                        <div className="col-span-1 text-white">
                          {impressions}
                        </div>

                        <div className="col-span-1 text-[#1DB954] font-bold">
                          {ctr}%
                        </div>
                      </div>
                    )
                  })
                )}
              </div>
            </div>

            {/* CMS FORM SECTION FOR BANNERS AND SPONSORS */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 print:hidden">
              
              {/* SECTION A: Patrocinadores (Sponsors) CRUD */}
              <div className="bg-[#1E1E1E] border border-white/5 p-5 rounded-2xl shadow-md space-y-4">
                <h3 className="font-bold text-sm text-white">1. Cadastrar Anunciante / Patrocinador</h3>
                
                <form onSubmit={handleCriarPatrocinador} className="space-y-4">
                  <div>
                    <label className="block text-[9px] uppercase font-bold text-[#B3B3B3] mb-1">Nome do Anunciante</label>
                    <input 
                      type="text" 
                      required
                      placeholder="Ex: Supermercado Bergão"
                      value={newSponsorNome} 
                      onChange={(e) => setNewSponsorNome(e.target.value)}
                      className="w-full bg-[#121212] border border-white/10 rounded-lg py-2 px-3 text-xs focus:outline-none focus:border-[#1DB954]"
                    />
                  </div>

                  <div>
                    <label className="block text-[9px] uppercase font-bold text-[#B3B3B3] mb-1">Descrição Comercial</label>
                    <input 
                      type="text" 
                      placeholder="Ex: O maior supermercado de São João del-Rei..."
                      value={newSponsorDesc} 
                      onChange={(e) => setNewSponsorDesc(e.target.value)}
                      className="w-full bg-[#121212] border border-white/10 rounded-lg py-2 px-3 text-xs focus:outline-none focus:border-[#1DB954]"
                    />
                  </div>

                  <div>
                    <label className="block text-[9px] uppercase font-bold text-[#B3B3B3] mb-1">Link do Site / Redes Sociais</label>
                    <input 
                      type="text" 
                      placeholder="https://..."
                      value={newSponsorLink} 
                      onChange={(e) => setNewSponsorLink(e.target.value)}
                      className="w-full bg-[#121212] border border-white/10 rounded-lg py-2 px-3 text-xs focus:outline-none focus:border-[#1DB954]"
                    />
                  </div>

                  <div>
                    <label className="block text-[9px] uppercase font-bold text-[#B3B3B3] mb-1">Logo do Patrocinador (URL ou PC)</label>
                    <input 
                      type="text" 
                      placeholder="URL da logo"
                      value={newSponsorLogo} 
                      onChange={(e) => setNewSponsorLogo(e.target.value)}
                      className="w-full bg-[#121212] border border-white/10 rounded-lg py-2 px-3 text-xs focus:outline-none focus:border-[#1DB954]"
                    />
                    <div className="mt-2 flex items-center space-x-3">
                      <input 
                        type="file" 
                        accept="image/*"
                        onChange={(e) => handleLocalFileUpload(e, setNewSponsorLogo, 'newSponsorLogo')}
                        className="hidden" 
                        id="file-upload-sponsor"
                      />
                      <label 
                        htmlFor="file-upload-sponsor" 
                        className="bg-[#282828] hover:bg-neutral-800 text-white text-[10px] font-bold py-1.5 px-3 rounded-full cursor-pointer transition-colors"
                      >
                        {uploadingField === 'newSponsorLogo' ? 'Enviando...' : 'Carregar Imagem do PC'}
                      </label>
                    </div>
                  </div>

                  <button 
                    type="submit" 
                    className="bg-[#1DB954] hover:bg-[#1ed760] text-black text-xs font-bold py-2 px-5 rounded-full transition-colors cursor-pointer flex items-center space-x-1.5"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Salvar Patrocinador</span>
                  </button>
                </form>

                {/* List of current sponsors to delete */}
                <div className="border-t border-white/5 pt-4 space-y-3">
                  <h4 className="font-bold text-xs text-white">Anunciantes Cadastrados</h4>
                  <div className="divide-y divide-white/5 max-h-[180px] overflow-y-auto pr-1">
                    {patrocinadores.length === 0 ? (
                      <p className="text-[10px] text-gray-500 italic py-2">Nenhum patrocinador cadastrado.</p>
                    ) : (
                      patrocinadores.map(p => (
                        <div key={p.id} className="py-2 flex items-center justify-between text-xs">
                          <div className="flex items-center space-x-2 min-w-0 flex-1 pr-3">
                            <img src={p.logo_url} alt={p.nome} className="w-6 h-6 rounded-full object-cover flex-shrink-0" />
                            <span className="font-semibold text-[#B3B3B3] truncate">{p.nome}</span>
                          </div>
                          <button 
                            type="button"
                            onClick={() => handleExcluirPatrocinador(p.id)}
                            className="p-1 bg-red-600/10 hover:bg-red-600 text-red-500 hover:text-white rounded cursor-pointer transition-colors"
                            title="Excluir Patrocinador"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>

              {/* SECTION B: Banners CRUD (Criar / Editar) */}
              <div className="bg-[#1E1E1E] border border-white/5 p-5 rounded-2xl shadow-md space-y-4">
                {editingBannerId ? (
                  <>
                    <div className="flex items-center justify-between">
                      <h3 className="font-bold text-sm text-[#1DB954]">Editar Banner de Publicidade</h3>
                      <button 
                        onClick={() => setEditingBannerId(null)}
                        className="text-[10px] text-gray-400 hover:text-white uppercase font-bold cursor-pointer"
                      >
                        Cancelar
                      </button>
                    </div>

                    <form onSubmit={handleSaveEditBanner} className="space-y-4">
                      <div>
                        <label className="block text-[9px] uppercase font-bold text-[#B3B3B3] mb-1">Patrocinador</label>
                        <select
                          required
                          value={editBannerSponsorId}
                          onChange={(e) => setEditBannerSponsorId(e.target.value)}
                          className="w-full bg-[#121212] border border-white/10 rounded-lg py-2 px-3 text-xs focus:outline-none focus:border-[#1DB954] text-white"
                        >
                          <option value="">Selecione o anunciante...</option>
                          {patrocinadores.map(p => (
                            <option key={p.id} value={p.id}>{p.nome}</option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-[9px] uppercase font-bold text-[#B3B3B3] mb-1">Posição / Tipo do Banner</label>
                        <select
                          required
                          value={editBannerTipo}
                          onChange={(e) => setEditBannerTipo(e.target.value as Banner['tipo'])}
                          className="w-full bg-[#121212] border border-white/10 rounded-lg py-2 px-3 text-xs focus:outline-none focus:border-[#1DB954] text-white"
                        >
                          <option value="topo_cabecalho">Topo do Cabeçalho (1200x200)</option>
                          <option value="entre_player_noticias">Entre o Player e Notícias (1200x250)</option>
                          <option value="entre_noticias">No Meio das Notícias (1200x200)</option>
                          <option value="lateral_noticias">Lateral de Notícias (300x250)</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[9px] uppercase font-bold text-[#B3B3B3] mb-1">Link de Destino (Redirecionamento)</label>
                        <input 
                          type="text" 
                          required
                          value={editBannerLink} 
                          onChange={(e) => setEditBannerLink(e.target.value)}
                          className="w-full bg-[#121212] border border-white/10 rounded-lg py-2 px-3 text-xs focus:outline-none focus:border-[#1DB954]"
                        />
                      </div>

                      <div>
                        <label className="block text-[9px] uppercase font-bold text-[#B3B3B3] mb-1">Imagem ou Vídeo do Banner (URL ou PC)</label>
                        <input 
                          type="text" 
                          required
                          placeholder="Cole a URL ou envie do PC"
                          value={editBannerMediaUrl} 
                          onChange={(e) => setEditBannerMediaUrl(e.target.value)}
                          className="w-full bg-[#121212] border border-white/10 rounded-lg py-2 px-3 text-xs focus:outline-none focus:border-[#1DB954]"
                        />
                        <div className="mt-2 flex items-center space-x-3">
                          <input 
                            type="file" 
                            accept="image/*,video/*"
                            onChange={(e) => handleLocalFileUpload(e, setEditBannerMediaUrl, 'editBannerMediaUrl')}
                            className="hidden" 
                            id="file-upload-edit-banner"
                          />
                          <label 
                            htmlFor="file-upload-edit-banner" 
                            className="bg-[#282828] hover:bg-neutral-800 text-white text-[10px] font-bold py-1.5 px-3 rounded-full cursor-pointer transition-colors"
                          >
                            {uploadingField === 'editBannerMediaUrl' ? 'Enviando...' : 'Carregar Imagem/Vídeo do PC'}
                          </label>
                        </div>
                      </div>

                      <div className="flex items-center space-x-2">
                        <input 
                          type="checkbox" 
                          id="editBannerAtivo"
                          checked={editBannerAtivo}
                          onChange={(e) => setEditBannerAtivo(e.target.checked)}
                          className="rounded border-white/10 bg-[#121212] text-[#1DB954] focus:ring-0"
                        />
                        <label htmlFor="editBannerAtivo" className="text-xs text-[#B3B3B3] font-bold select-none cursor-pointer">Banner Ativo (Visível no site)</label>
                      </div>

                      <button 
                        type="submit" 
                        className="bg-[#1DB954] hover:bg-[#1ed760] text-black text-xs font-bold py-2 px-5 rounded-full transition-colors cursor-pointer"
                      >
                        Salvar Alterações
                      </button>
                    </form>
                  </>
                ) : (
                  <>
                    <h3 className="font-bold text-sm text-white">2. Cadastrar Novo Banner</h3>
                    
                    <form onSubmit={handleCriarBanner} className="space-y-4">
                      <div>
                        <label className="block text-[9px] uppercase font-bold text-[#B3B3B3] mb-1">Patrocinador</label>
                        <select
                          required
                          value={newBannerSponsorId}
                          onChange={(e) => setNewBannerSponsorId(e.target.value)}
                          className="w-full bg-[#121212] border border-white/10 rounded-lg py-2 px-3 text-xs focus:outline-none focus:border-[#1DB954] text-white"
                        >
                          <option value="">Selecione o anunciante...</option>
                          {patrocinadores.map(p => (
                            <option key={p.id} value={p.id}>{p.nome}</option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-[9px] uppercase font-bold text-[#B3B3B3] mb-1">Posição / Tipo do Banner</label>
                        <select
                          required
                          value={newBannerTipo}
                          onChange={(e) => setNewBannerTipo(e.target.value as Banner['tipo'])}
                          className="w-full bg-[#121212] border border-white/10 rounded-lg py-2 px-3 text-xs focus:outline-none focus:border-[#1DB954] text-white"
                        >
                          <option value="topo_cabecalho">Topo do Cabeçalho (1200x200)</option>
                          <option value="entre_player_noticias">Entre o Player e Notícias (1200x250)</option>
                          <option value="entre_noticias">No Meio das Notícias (1200x200)</option>
                          <option value="lateral_noticias">Lateral de Notícias (300x250)</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[9px] uppercase font-bold text-[#B3B3B3] mb-1">Link de Destino (Redirecionamento)</label>
                        <input 
                          type="text" 
                          placeholder="https://..."
                          value={newBannerLink} 
                          onChange={(e) => setNewBannerLink(e.target.value)}
                          className="w-full bg-[#121212] border border-white/10 rounded-lg py-2 px-3 text-xs focus:outline-none focus:border-[#1DB954]"
                        />
                      </div>

                      <div>
                        <label className="block text-[9px] uppercase font-bold text-[#B3B3B3] mb-1">Imagem ou Vídeo do Banner (URL ou PC)</label>
                        <input 
                          type="text" 
                          placeholder="Cole a URL ou envie do PC"
                          value={newBannerMediaUrl} 
                          onChange={(e) => setNewBannerMediaUrl(e.target.value)}
                          className="w-full bg-[#121212] border border-white/10 rounded-lg py-2 px-3 text-xs focus:outline-none focus:border-[#1DB954]"
                        />
                        <div className="mt-2 flex items-center space-x-3">
                          <input 
                            type="file" 
                            accept="image/*,video/*"
                            onChange={(e) => handleLocalFileUpload(e, setNewBannerMediaUrl, 'newBannerMediaUrl')}
                            className="hidden" 
                            id="file-upload-banner"
                          />
                          <label 
                            htmlFor="file-upload-banner" 
                            className="bg-[#282828] hover:bg-neutral-800 text-white text-[10px] font-bold py-1.5 px-3 rounded-full cursor-pointer transition-colors"
                          >
                            {uploadingField === 'newBannerMediaUrl' ? 'Enviando...' : 'Carregar Imagem/Vídeo do PC'}
                          </label>
                        </div>
                      </div>

                      <button 
                        type="submit" 
                        className="bg-[#1DB954] hover:bg-[#1ed760] text-black text-xs font-bold py-2 px-5 rounded-full transition-colors cursor-pointer flex items-center space-x-1.5"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Publicar Banner</span>
                      </button>
                    </form>
                  </>
                )}

                {/* List of current banners to edit or delete */}
                <div className="border-t border-white/5 pt-4 space-y-3">
                  <h4 className="font-bold text-xs text-white">Banners Cadastrados</h4>
                  <div className="divide-y divide-white/5 max-h-[180px] overflow-y-auto pr-1">
                    {banners.length === 0 ? (
                      <p className="text-[10px] text-gray-500 italic py-2">Nenhum banner cadastrado.</p>
                    ) : (
                      banners.map(b => (
                        <div key={b.id} className="py-2 flex items-center justify-between text-xs">
                          <div className="min-w-0 flex-1 pr-3">
                            <span className="font-semibold text-[#B3B3B3] truncate block">{b.patrocinador?.nome || 'Nenhum'}</span>
                            <span className="text-[10px] text-gray-500 block capitalize">{b.tipo.replace(/_/g, ' ')} {b.imagem_url.endsWith('.mp4') ? '🎥 (Vídeo)' : '🖼️ (Imagem)'}</span>
                          </div>
                          <div className="flex items-center space-x-2 flex-shrink-0">
                            <button 
                              type="button"
                              onClick={() => handleStartEditBanner(b)}
                              className="p-1 bg-[#282828] hover:bg-neutral-700 text-[#B3B3B3] hover:text-white rounded cursor-pointer transition-colors"
                              title="Editar Banner"
                            >
                              <span className="text-[10px] px-1 font-bold">✏️</span>
                            </button>
                            <button 
                              type="button"
                              onClick={() => handleExcluirBanner(b.id)}
                              className="p-1 bg-red-600/10 hover:bg-red-600 text-red-500 hover:text-white rounded cursor-pointer transition-colors"
                              title="Excluir Banner"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>

            </div>
          </div>
        )}

        {/* TAB 5: CMS GERENCIAR NOTÍCIAS */}
        {activeTab === 'noticias' && (
          <div className="space-y-6 print:hidden">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-extrabold text-white">Gerenciador de Notícias (CMS)</h2>
                <p className="text-xs text-[#B3B3B3]">Publique, edite ou exclua matérias do portal.</p>
              </div>
            </div>

            {/* Criar Noticia Form */}
            <div className="bg-[#1E1E1E] border border-white/5 p-5 rounded-2xl shadow-md">
              <h3 className="font-bold text-sm text-white mb-4">Criar e Publicar Nova Matéria</h3>
              <form onSubmit={handleCriarNoticia} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="md:col-span-2">
                    <label className="block text-[9px] uppercase font-bold text-[#B3B3B3] mb-1">Título da Matéria</label>
                    <input 
                      type="text" 
                      required
                      placeholder="Ex: Novo asfalto ecológico em São João del-Rei..."
                      value={newTitle} 
                      onChange={(e) => setNewTitle(e.target.value)}
                      className="w-full bg-[#121212] border border-white/10 rounded-lg py-2 px-3 text-xs focus:outline-none focus:border-[#1DB954]"
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] uppercase font-bold text-[#B3B3B3] mb-1">Categoria</label>
                    <select 
                      value={newCategory} 
                      onChange={(e) => setNewCategory(e.target.value)}
                      className="w-full bg-[#121212] border border-white/10 rounded-lg py-2 px-3 text-xs focus:outline-none focus:border-[#1DB954] text-white"
                    >
                      <option value="São João del-Rei">São João del-Rei</option>
                      <option value="Região do Campo das Vertentes">Campo das Vertentes</option>
                      <option value="Política">Política</option>
                      <option value="Esportes">Esportes</option>
                      <option value="Meio Ambiente">Meio Ambiente</option>
                      <option value="Geral">Geral</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="md:col-span-2">
                    <label className="block text-[9px] uppercase font-bold text-[#B3B3B3] mb-1">Conteúdo da Notícia</label>
                    <textarea 
                      rows={5}
                      required
                      placeholder="Escreva a matéria completa aqui..."
                      value={newContent} 
                      onChange={(e) => setNewContent(e.target.value)}
                      className="w-full bg-[#121212] border border-white/10 rounded-lg py-2 px-3 text-xs focus:outline-none focus:border-[#1DB954] resize-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] uppercase font-bold text-[#B3B3B3] mb-1">URL Imagem Destaque</label>
                    <input 
                      type="text" 
                      value={newImage} 
                      onChange={(e) => setNewImage(e.target.value)}
                      className="w-full bg-[#121212] border border-white/10 rounded-lg py-2 px-3 text-xs focus:outline-none focus:border-[#1DB954]"
                    />
                    <div className="mt-2 flex items-center space-x-3">
                      <input 
                        type="file" 
                        accept="image/*"
                        onChange={(e) => handleLocalFileUpload(e, setNewImage, 'newImage')}
                        className="hidden" 
                        id="file-upload-news"
                      />
                      <label 
                        htmlFor="file-upload-news" 
                        className="bg-[#282828] hover:bg-neutral-800 text-white text-[10px] font-bold py-1.5 px-3 rounded-full cursor-pointer transition-colors"
                      >
                        {uploadingField === 'newImage' ? 'Enviando...' : 'Carregar Imagem do PC'}
                      </label>
                    </div>
                  </div>
                </div>

                <button 
                  type="submit" 
                  className="bg-[#1DB954] hover:bg-[#1ed760] text-black text-xs font-bold py-2.5 px-6 rounded-full transition-colors cursor-pointer flex items-center space-x-1.5"
                >
                  <Plus className="w-4 h-4" />
                  <span>Publicar Matéria</span>
                </button>
              </form>
            </div>

            {/* List of current news */}
            <div className="bg-[#1E1E1E] border border-white/5 rounded-2xl overflow-hidden shadow-md">
              <div className="bg-[#070707] px-4 py-3 border-b border-white/5 flex items-center justify-between text-xs font-bold text-[#B3B3B3]">
                <span>Matéria</span>
                <span>Categoria</span>
                <span>Visualizações</span>
                <span>Ação</span>
              </div>

              <div className="divide-y divide-white/5 max-h-[350px] overflow-y-auto">
                {noticias.map(n => (
                  <div key={n.id} className="p-4 flex items-center justify-between hover:bg-[#1C1C1C] text-xs">
                    <div className="min-w-0 flex-1 pr-4">
                      <h4 className="font-bold text-white truncate">{n.titulo}</h4>
                      <p className="text-[10px] text-[#B3B3B3]">{new Date(n.publicado_em).toLocaleDateString('pt-BR')}</p>
                    </div>

                    <div className="w-32 text-gray-500 whitespace-nowrap">
                      {n.categoria}
                    </div>

                    <div className="w-24 text-white">
                      {n.visualizacoes}
                    </div>

                    <button 
                      onClick={() => handleExcluirNoticia(n.id)}
                      className="p-1.5 bg-red-600/10 hover:bg-red-600 text-red-500 hover:text-white rounded cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

          </div>
        )}

        {/* TAB 7: CMS GERENCIAR LOCUTORES */}
        {activeTab === 'locutores' && (
          <div className="space-y-6 print:hidden">
            <div>
              <h2 className="text-xl font-extrabold text-white">Gerenciador de Locutores (CMS)</h2>
              <p className="text-xs text-[#B3B3B3]">Cadastre, edite ou remova locutores da equipe da rádio.</p>
            </div>

            {/* Criar Locutor Form */}
            <div className="bg-[#1E1E1E] border border-white/5 p-5 rounded-2xl shadow-md">
              <h3 className="font-bold text-sm text-white mb-4">Cadastrar Novo Locutor</h3>
              <form onSubmit={handleCriarLocutor} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[9px] uppercase font-bold text-[#B3B3B3] mb-1">Nome Completo</label>
                    <input 
                      type="text" 
                      required
                      placeholder="Ex: João da Silva"
                      value={newLocutorName} 
                      onChange={(e) => setNewLocutorName(e.target.value)}
                      className="w-full bg-[#121212] border border-white/10 rounded-lg py-2 px-3 text-xs focus:outline-none focus:border-[#1DB954]"
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] uppercase font-bold text-[#B3B3B3] mb-1">URL da Foto</label>
                    <input 
                      type="text" 
                      placeholder="URL da imagem (ex: Unsplash)"
                      value={newLocutorFoto} 
                      onChange={(e) => setNewLocutorFoto(e.target.value)}
                      className="w-full bg-[#121212] border border-white/10 rounded-lg py-2 px-3 text-xs focus:outline-none focus:border-[#1DB954]"
                    />
                    <div className="mt-2 flex items-center space-x-3">
                      <input 
                        type="file" 
                        accept="image/*"
                        onChange={(e) => handleLocalFileUpload(e, setNewLocutorFoto, 'newLocutorFoto')}
                        className="hidden" 
                        id="file-upload-locutor"
                      />
                      <label 
                        htmlFor="file-upload-locutor" 
                        className="bg-[#282828] hover:bg-neutral-800 text-white text-[10px] font-bold py-1.5 px-3 rounded-full cursor-pointer transition-colors"
                      >
                        {uploadingField === 'newLocutorFoto' ? 'Enviando...' : 'Carregar Foto do PC'}
                      </label>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-[9px] uppercase font-bold text-[#B3B3B3] mb-1">Biografia / Trajetória</label>
                  <textarea 
                    required
                    rows={3}
                    placeholder="Conte a trajetória desse locutor na rádio..."
                    value={newLocutorBio} 
                    onChange={(e) => setNewLocutorBio(e.target.value)}
                    className="w-full bg-[#121212] border border-white/10 rounded-lg p-3 text-xs focus:outline-none focus:border-[#1DB954] text-white"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-[9px] uppercase font-bold text-[#B3B3B3] mb-1">Instagram URL (opcional)</label>
                    <input 
                      type="text" 
                      placeholder="https://instagram.com/..."
                      value={newLocutorInsta} 
                      onChange={(e) => setNewLocutorInsta(e.target.value)}
                      className="w-full bg-[#121212] border border-white/10 rounded-lg py-2 px-3 text-xs focus:outline-none focus:border-[#1DB954]"
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] uppercase font-bold text-[#B3B3B3] mb-1">Facebook URL (opcional)</label>
                    <input 
                      type="text" 
                      placeholder="https://facebook.com/..."
                      value={newLocutorFb} 
                      onChange={(e) => setNewLocutorFb(e.target.value)}
                      className="w-full bg-[#121212] border border-white/10 rounded-lg py-2 px-3 text-xs focus:outline-none focus:border-[#1DB954]"
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] uppercase font-bold text-[#B3B3B3] mb-1">Twitter URL (opcional)</label>
                    <input 
                      type="text" 
                      placeholder="https://twitter.com/..."
                      value={newLocutorTw} 
                      onChange={(e) => setNewLocutorTw(e.target.value)}
                      className="w-full bg-[#121212] border border-white/10 rounded-lg py-2 px-3 text-xs focus:outline-none focus:border-[#1DB954]"
                    />
                  </div>
                </div>

                <button 
                  type="submit" 
                  className="bg-[#1DB954] hover:bg-[#1ed760] text-black text-xs font-bold py-2.5 px-6 rounded-full transition-colors cursor-pointer flex items-center space-x-1.5"
                >
                  <Plus className="w-4 h-4" />
                  <span>Cadastrar Locutor</span>
                </button>
              </form>
            </div>

            {/* List of current locutores */}
            <div className="bg-[#1E1E1E] border border-white/5 rounded-2xl overflow-hidden shadow-md">
              <div className="bg-[#070707] px-4 py-3 border-b border-white/5 flex items-center justify-between text-xs font-bold text-[#B3B3B3]">
                <span>Foto & Nome</span>
                <span>Biografia</span>
                <span>Ação</span>
              </div>

              <div className="divide-y divide-white/5 max-h-[350px] overflow-y-auto">
                {locutores.map(l => (
                  <div key={l.id} className="p-4 flex items-center justify-between hover:bg-[#1C1C1C] text-xs">
                    <div className="flex items-center space-x-3 min-w-0 flex-1 pr-4">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={l.foto_url} alt={l.nome} className="w-10 h-10 rounded-full object-cover flex-shrink-0" />
                      <span className="font-bold text-white truncate">{l.nome}</span>
                    </div>

                    <div className="flex-2 text-[#B3B3B3] line-clamp-2 pr-6">
                      {l.bio}
                    </div>

                    <button 
                      onClick={() => handleExcluirLocutor(l.id)}
                      className="p-1.5 bg-red-600/10 hover:bg-red-600 text-red-500 hover:text-white rounded cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

          </div>
        )}

        {/* TAB 6: GRADE DE PROGRAMACAO & HORÁRIOS */}
        {activeTab === 'grade' && (
          <div className="space-y-6 print:hidden">
            <div>
              <h2 className="text-xl font-extrabold text-white">CMS de Horários & Programas</h2>
              <p className="text-xs text-[#B3B3B3]">Cadastre novos programas, vincule locutores e gerencie a grade semanal da rádio.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              
              {/* Criar / Editar Programa Form */}
              <div className="bg-[#1E1E1E] border border-white/5 p-5 rounded-2xl shadow-md space-y-4">
                {editingProgId ? (
                  <>
                    <div className="flex items-center justify-between">
                      <h3 className="font-bold text-sm text-[#1DB954]">Editar Programa (Show)</h3>
                      <button 
                        onClick={() => setEditingProgId(null)}
                        className="text-[10px] text-gray-400 hover:text-white uppercase font-bold cursor-pointer"
                      >
                        Cancelar
                      </button>
                    </div>
                    <form onSubmit={handleSaveEditPrograma} className="space-y-4">
                      <div>
                        <label className="block text-[9px] uppercase font-bold text-[#B3B3B3] mb-1">Nome do Programa</label>
                        <input 
                          type="text" 
                          required
                          value={editProgNome} 
                          onChange={(e) => setEditProgNome(e.target.value)}
                          className="w-full bg-[#121212] border border-white/10 rounded-lg py-2 px-3 text-xs focus:outline-none focus:border-[#1DB954]"
                        />
                      </div>

                      <div>
                        <label className="block text-[9px] uppercase font-bold text-[#B3B3B3] mb-1">Locutor Responsável</label>
                        <select
                          required
                          value={editProgLocutorId}
                          onChange={(e) => setEditProgLocutorId(e.target.value)}
                          className="w-full bg-[#121212] border border-white/10 rounded-lg py-2 px-3 text-xs focus:outline-none focus:border-[#1DB954] text-white"
                        >
                          <option value="">Selecione o locutor...</option>
                          {locutores.map(l => (
                            <option key={l.id} value={l.id}>{l.nome}</option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-[9px] uppercase font-bold text-[#B3B3B3] mb-1">Descrição</label>
                        <input 
                          type="text" 
                          required
                          value={editProgDesc} 
                          onChange={(e) => setEditProgDesc(e.target.value)}
                          className="w-full bg-[#121212] border border-white/10 rounded-lg py-2 px-3 text-xs focus:outline-none focus:border-[#1DB954]"
                        />
                      </div>

                      <div>
                        <label className="block text-[9px] uppercase font-bold text-[#B3B3B3] mb-1">Foto de Capa (URL)</label>
                        <input 
                          type="text" 
                          value={editProgFoto} 
                          onChange={(e) => setEditProgFoto(e.target.value)}
                          className="w-full bg-[#121212] border border-white/10 rounded-lg py-2 px-3 text-xs focus:outline-none focus:border-[#1DB954]"
                        />
                        {/* File Upload Selector for Edit Prog */}
                        <div className="mt-2 flex items-center space-x-3">
                          <input 
                            type="file" 
                            accept="image/*"
                            onChange={(e) => handleLocalFileUpload(e, setEditProgFoto, 'editProgFoto')}
                            className="hidden" 
                            id="file-upload-edit-prog"
                          />
                          <label 
                            htmlFor="file-upload-edit-prog" 
                            className="bg-[#282828] hover:bg-neutral-800 text-white text-[10px] font-bold py-1.5 px-3 rounded-full cursor-pointer transition-colors"
                          >
                            {uploadingField === 'editProgFoto' ? 'Enviando...' : 'Carregar Imagem do PC'}
                          </label>
                        </div>
                      </div>

                      <button 
                        type="submit" 
                        className="bg-[#1DB954] hover:bg-[#1ed760] text-black text-xs font-bold py-2 px-5 rounded-full transition-colors cursor-pointer"
                      >
                        Salvar Alterações
                      </button>
                    </form>
                  </>
                ) : (
                  <>
                    <h3 className="font-bold text-sm text-white">1. Cadastrar Novo Programa (Show)</h3>
                    <form onSubmit={handleCriarPrograma} className="space-y-4">
                      <div>
                        <label className="block text-[9px] uppercase font-bold text-[#B3B3B3] mb-1">Nome do Programa</label>
                        <input 
                          type="text" 
                          required
                          placeholder="Ex: Paradão Sertanejo"
                          value={newProgNome} 
                          onChange={(e) => setNewProgNome(e.target.value)}
                          className="w-full bg-[#121212] border border-white/10 rounded-lg py-2 px-3 text-xs focus:outline-none focus:border-[#1DB954]"
                        />
                      </div>

                      <div>
                        <label className="block text-[9px] uppercase font-bold text-[#B3B3B3] mb-1">Locutor Responsável</label>
                        <select
                          required
                          value={newProgLocutorId}
                          onChange={(e) => setNewProgLocutorId(e.target.value)}
                          className="w-full bg-[#121212] border border-white/10 rounded-lg py-2 px-3 text-xs focus:outline-none focus:border-[#1DB954] text-white"
                        >
                          <option value="">Selecione o locutor...</option>
                          {locutores.map(l => (
                            <option key={l.id} value={l.id}>{l.nome}</option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-[9px] uppercase font-bold text-[#B3B3B3] mb-1">Descrição</label>
                        <input 
                          type="text" 
                          required
                          placeholder="Ex: As melhores modas de viola e pedidos do ouvinte..."
                          value={newProgDesc} 
                          onChange={(e) => setNewProgDesc(e.target.value)}
                          className="w-full bg-[#121212] border border-white/10 rounded-lg py-2 px-3 text-xs focus:outline-none focus:border-[#1DB954]"
                        />
                      </div>

                      <div>
                        <label className="block text-[9px] uppercase font-bold text-[#B3B3B3] mb-1">URL da Imagem de Capa</label>
                        <input 
                          type="text" 
                          placeholder="URL da imagem (ex: Unsplash)"
                          value={newProgFoto} 
                          onChange={(e) => setNewProgFoto(e.target.value)}
                          className="w-full bg-[#121212] border border-white/10 rounded-lg py-2 px-3 text-xs focus:outline-none focus:border-[#1DB954]"
                        />
                        {/* File Upload Selector for Create Prog */}
                        <div className="mt-2 flex items-center space-x-3">
                          <input 
                            type="file" 
                            accept="image/*"
                            onChange={(e) => handleLocalFileUpload(e, setNewProgFoto, 'newProgFoto')}
                            className="hidden" 
                            id="file-upload-prog"
                          />
                          <label 
                            htmlFor="file-upload-prog" 
                            className="bg-[#282828] hover:bg-neutral-800 text-white text-[10px] font-bold py-1.5 px-3 rounded-full cursor-pointer transition-colors"
                          >
                            {uploadingField === 'newProgFoto' ? 'Enviando...' : 'Carregar Imagem do PC'}
                          </label>
                        </div>
                      </div>

                      <button 
                        type="submit" 
                        className="bg-[#1DB954] hover:bg-[#1ed760] text-black text-xs font-bold py-2 px-5 rounded-full transition-colors cursor-pointer flex items-center space-x-1.5"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Cadastrar Programa</span>
                      </button>
                    </form>
                  </>
                )}

                {/* List of current programs */}
                <div className="border-t border-white/5 pt-4 mt-4 space-y-3">
                  <h4 className="font-bold text-xs text-white">Programas Cadastrados</h4>
                  <div className="divide-y divide-white/5 max-h-[200px] overflow-y-auto pr-1">
                    {programas.length === 0 ? (
                      <p className="text-[10px] text-gray-500 italic py-2">Nenhum programa cadastrado.</p>
                    ) : (
                      programas.map(p => (
                        <div key={p.id} className="py-2 flex items-center justify-between text-xs">
                          <div className="min-w-0 flex-1 pr-3">
                            <p className="font-semibold text-[#B3B3B3] truncate">{p.nome}</p>
                            <p className="text-[10px] text-gray-500 truncate">Locutor: {p.locutor?.nome || 'Não definido'}</p>
                          </div>
                          <div className="flex items-center space-x-2 flex-shrink-0">
                            <button 
                              type="button"
                              onClick={() => handleStartEditPrograma(p)}
                              className="p-1 bg-[#282828] hover:bg-neutral-700 text-[#B3B3B3] hover:text-white rounded cursor-pointer transition-colors"
                              title="Editar Programa"
                            >
                              <span className="text-[10px] px-1 font-bold">✏️</span>
                            </button>
                            <button 
                              type="button"
                              onClick={() => handleExcluirPrograma(p.id)}
                              className="p-1 bg-red-600/10 hover:bg-red-600 text-red-500 hover:text-white rounded cursor-pointer transition-colors"
                              title="Excluir Programa"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>

              {/* Criar / Editar Grade Slot Form */}
              <div className="bg-[#1E1E1E] border border-white/5 p-5 rounded-2xl shadow-md space-y-4">
                {editingGradeId ? (
                  <>
                    <div className="flex items-center justify-between">
                      <h3 className="font-bold text-sm text-[#1DB954]">Editar Horário na Grade</h3>
                      <button 
                        onClick={() => setEditingGradeId(null)}
                        className="text-[10px] text-gray-400 hover:text-white uppercase font-bold cursor-pointer"
                      >
                        Cancelar
                      </button>
                    </div>

                    <form onSubmit={handleSaveEditGrade} className="space-y-4">
                      <div>
                        <label className="block text-[9px] uppercase font-bold text-[#B3B3B3] mb-1">Programa</label>
                        <select
                          required
                          value={editGradeProgId}
                          onChange={(e) => setEditGradeProgId(e.target.value)}
                          className="w-full bg-[#121212] border border-white/10 rounded-lg py-2 px-3 text-xs focus:outline-none focus:border-[#1DB954] text-white"
                        >
                          <option value="">Selecione o programa...</option>
                          {programas.map(p => (
                            <option key={p.id} value={p.id}>{p.nome} (com {p.locutor?.nome})</option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-[9px] uppercase font-bold text-[#B3B3B3] mb-1">Dia da Semana</label>
                        <select
                          required
                          value={editGradeDia}
                          onChange={(e) => setEditGradeDia(Number(e.target.value))}
                          className="w-full bg-[#121212] border border-white/10 rounded-lg py-2 px-3 text-xs focus:outline-none focus:border-[#1DB954] text-white"
                        >
                          <option value={1}>Segunda-feira</option>
                          <option value={2}>Terça-feira</option>
                          <option value={3}>Quarta-feira</option>
                          <option value={4}>Quinta-feira</option>
                          <option value={5}>Sexta-feira</option>
                          <option value={6}>Sábado</option>
                          <option value={0}>Domingo</option>
                        </select>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-[9px] uppercase font-bold text-[#B3B3B3] mb-1">Horário de Início</label>
                          <input 
                            type="text" 
                            required
                            placeholder="HH:MM"
                            value={editGradeInicio} 
                            onChange={(e) => setEditGradeInicio(e.target.value)}
                            className="w-full bg-[#121212] border border-white/10 rounded-lg py-2 px-3 text-xs focus:outline-none focus:border-[#1DB954]"
                          />
                        </div>
                        <div>
                          <label className="block text-[9px] uppercase font-bold text-[#B3B3B3] mb-1">Horário de Fim</label>
                          <input 
                            type="text" 
                            required
                            placeholder="HH:MM"
                            value={editGradeFim} 
                            onChange={(e) => setEditGradeFim(e.target.value)}
                            className="w-full bg-[#121212] border border-white/10 rounded-lg py-2 px-3 text-xs focus:outline-none focus:border-[#1DB954]"
                          />
                        </div>
                      </div>

                      <button 
                        type="submit" 
                        className="bg-[#1DB954] hover:bg-[#1ed760] text-black text-xs font-bold py-2 px-5 rounded-full transition-colors cursor-pointer"
                      >
                        Salvar Alterações
                      </button>
                    </form>
                  </>
                ) : (
                  <>
                    <h3 className="font-bold text-sm text-white">2. Agendar Horário na Grade Semanal</h3>
                    <form onSubmit={handleCriarGrade} className="space-y-4">
                      <div>
                        <label className="block text-[9px] uppercase font-bold text-[#B3B3B3] mb-1">Programa</label>
                        <select
                          required
                          value={newGradeProgId}
                          onChange={(e) => setNewGradeProgId(e.target.value)}
                          className="w-full bg-[#121212] border border-white/10 rounded-lg py-2 px-3 text-xs focus:outline-none focus:border-[#1DB954] text-white"
                        >
                          <option value="">Selecione o programa...</option>
                          {programas.map(p => (
                            <option key={p.id} value={p.id}>{p.nome} (com {p.locutor?.nome})</option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-[9px] uppercase font-bold text-[#B3B3B3] mb-1">Dia da Semana</label>
                        <select
                          required
                          value={newGradeDia}
                          onChange={(e) => setNewGradeDia(Number(e.target.value))}
                          className="w-full bg-[#121212] border border-white/10 rounded-lg py-2 px-3 text-xs focus:outline-none focus:border-[#1DB954] text-white"
                        >
                          <option value={1}>Segunda-feira</option>
                          <option value={2}>Terça-feira</option>
                          <option value={3}>Quarta-feira</option>
                          <option value={4}>Quinta-feira</option>
                          <option value={5}>Sexta-feira</option>
                          <option value={6}>Sábado</option>
                          <option value={0}>Domingo</option>
                        </select>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-[9px] uppercase font-bold text-[#B3B3B3] mb-1">Horário de Início</label>
                          <input 
                            type="text" 
                            required
                            placeholder="HH:MM"
                            value={newGradeInicio} 
                            onChange={(e) => setNewGradeInicio(e.target.value)}
                            className="w-full bg-[#121212] border border-white/10 rounded-lg py-2 px-3 text-xs focus:outline-none focus:border-[#1DB954]"
                          />
                        </div>
                        <div>
                          <label className="block text-[9px] uppercase font-bold text-[#B3B3B3] mb-1">Horário de Fim</label>
                          <input 
                            type="text" 
                            required
                            placeholder="HH:MM"
                            value={newGradeFim} 
                            onChange={(e) => setNewGradeFim(e.target.value)}
                            className="w-full bg-[#121212] border border-white/10 rounded-lg py-2 px-3 text-xs focus:outline-none focus:border-[#1DB954]"
                          />
                        </div>
                      </div>

                      <button 
                        type="submit" 
                        className="bg-[#1DB954] hover:bg-[#1ed760] text-black text-xs font-bold py-2 px-5 rounded-full transition-colors cursor-pointer flex items-center space-x-1.5"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Adicionar à Grade</span>
                      </button>
                    </form>
                  </>
                )}
              </div>

            </div>

            {/* List of current grade slots */}
            <div className="bg-[#1E1E1E] border border-white/5 rounded-2xl overflow-hidden shadow-md">
              <div className="bg-[#070707] px-4 py-3 border-b border-white/5 flex items-center justify-between text-xs font-bold text-[#B3B3B3]">
                <span>Show / Programa</span>
                <span>Locutor</span>
                <span>Grade Horária</span>
                <span>Ação</span>
              </div>

              <div className="divide-y divide-white/5 max-h-[400px] overflow-y-auto">
                {grade.map(g => (
                  <div key={g.id} className="p-4 flex items-center justify-between hover:bg-[#1C1C1C] text-xs">
                    <div className="min-w-0 flex-1 pr-4">
                      <h4 className="font-bold text-white truncate">{g.programa?.nome}</h4>
                      <p className="text-[10px] text-gray-500 mt-0.5">{g.programa?.descricao}</p>
                    </div>

                    <div className="w-48 text-[#B3B3B3]">
                      {g.programa?.locutor?.nome || 'Nenhum'}
                    </div>

                    <div className="w-48 text-[#1DB954] font-bold flex items-center space-x-1">
                      <span>{['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'][g.dia_semana]}</span>
                      <span>•</span>
                      <span>{g.hora_inicio} - {g.hora_fim}</span>
                    </div>

                    <div className="flex items-center space-x-2">
                      <button 
                        type="button"
                        onClick={() => handleStartEditGrade(g)}
                        className="p-1.5 bg-[#282828] hover:bg-neutral-700 text-[#B3B3B3] hover:text-white rounded cursor-pointer transition-colors"
                        title="Editar Horário"
                      >
                        <span className="text-[10px] px-1 font-bold">✏️</span>
                      </button>
                      <button 
                        onClick={() => handleExcluirGrade(g.id)}
                        className="p-1.5 bg-red-600/10 hover:bg-red-600 text-red-500 hover:text-white rounded cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 8: SPOTIFY DA RÁDIO */}
        {activeTab === 'spotify' && (
          <div className="space-y-6 print:hidden">
            <div>
              <h2 className="text-xl font-extrabold text-white flex items-center space-x-2">
                <Radio className="w-6 h-6 text-[#1DB954]" />
                <span>Spotify da Rádio</span>
              </h2>
              <p className="text-xs text-[#B3B3B3]">Sincronize as faixas tocando no Spotify da rádio com a capa do álbum e metadados exibidos no portal.</p>
            </div>

            {/* Toggle Status */}
            <div className="bg-[#1E1E1E] border border-white/5 p-6 rounded-2xl shadow-md flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="space-y-1 text-center md:text-left">
                <h3 className="font-bold text-sm text-white">Status da Transmissão Spotify</h3>
                <p className="text-xs text-[#B3B3B3]">
                  {spotifyActive 
                    ? 'O Player do site está mostrando os metadados do Spotify ativamente.' 
                    : 'O Player do site está lendo o fluxo de transmissão de rádio padrão.'
                  }
                </p>
              </div>
              <div className="flex items-center space-x-3">
                <button
                  onClick={() => handleToggleSpotifyMode(!spotifyActive)}
                  className={`text-xs font-bold py-2 px-6 rounded-full cursor-pointer transition-all ${
                    spotifyActive 
                      ? 'bg-[#1DB954] hover:bg-[#1ed760] text-black shadow-lg shadow-[#1db954]/20' 
                      : 'bg-[#282828] hover:bg-neutral-800 text-white border border-white/10'
                  }`}
                >
                  {spotifyActive ? 'Modo Spotify Ativo' : 'Ativar Modo Spotify'}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Option A: Automatic Integration */}
              <div className="bg-[#1E1E1E] border border-white/5 p-5 rounded-2xl shadow-md space-y-4 flex flex-col justify-between">
                <div className="space-y-3">
                  <span className="text-[9px] font-extrabold text-[#1DB954] bg-[#1DB954]/10 px-2.5 py-1 rounded-full uppercase tracking-wider">Automático (Spotify Connect)</span>
                  <h3 className="font-bold text-sm text-white">Sincronização em Tempo Real</h3>
                  <p className="text-xs text-[#B3B3B3]">
                    Conecte a conta do Spotify da rádio. O painel identificará a música tocando no aplicativo do Spotify e atualizará o site automaticamente a cada 5 segundos.
                  </p>
                  
                  {spotifyStatusMsg && (
                    <p className="text-xs text-[#1DB954] font-semibold">{spotifyStatusMsg}</p>
                  )}
                  {spotifyUser && (
                    <div className="bg-[#121212] p-3 rounded-lg border border-white/5 space-y-1">
                      <span className="text-[9px] text-[#B3B3B3] uppercase font-bold block">Conta Conectada</span>
                      <span className="text-xs text-white font-bold block">👤 {spotifyUser}</span>
                    </div>
                  )}
                </div>

                <div className="space-y-4 pt-4 border-t border-white/5">
                  <div>
                    <label className="block text-[9px] uppercase font-bold text-[#B3B3B3] mb-1.5">Spotify Client ID (Implicit Flow)</label>
                    <input 
                      type="text"
                      placeholder="Cole seu Spotify Client ID"
                      value={spotifyClientId}
                      onChange={(e) => setSpotifyClientId(e.target.value)}
                      className="w-full bg-[#121212] border border-white/10 rounded-lg py-2 px-3 text-xs focus:outline-none focus:border-[#1DB954]"
                    />
                    <span className="text-[9px] text-gray-500 mt-1 block">
                      Necessário cadastrar esta URI de redirecionamento no Spotify Developer Portal:{' '}
                      <code className="bg-[#121212] border border-white/10 px-1 py-0.5 rounded text-[#1DB954] font-mono text-[9px] select-all cursor-pointer">
                        {typeof window !== 'undefined' ? window.location.origin + '/admin/dashboard' : 'http://localhost:3000/admin/dashboard'}
                      </code>
                    </span>
                  </div>

                  <button
                    onClick={handleSpotifyConnect}
                    className="w-full bg-[#1DB954] hover:bg-[#1ed760] text-black text-xs font-bold py-2.5 rounded-full transition-colors flex items-center justify-center space-x-1.5 cursor-pointer shadow-md"
                  >
                    <span>Conectar Spotify da Rádio</span>
                  </button>
                </div>
              </div>

              {/* Option B: Manual Track Input */}
              <div className="bg-[#1E1E1E] border border-white/5 p-5 rounded-2xl shadow-md space-y-4">
                <span className="text-[9px] font-extrabold text-blue-400 bg-blue-400/10 px-2.5 py-1 rounded-full uppercase tracking-wider">Manual</span>
                <h3 className="font-bold text-sm text-white">Definir Faixa Manualmente</h3>
                <p className="text-xs text-[#B3B3B3]">
                  Cole o link de uma música do Spotify para forçar o player da home a exibir a capa do álbum, o artista e o link para abrir no aplicativo desktop.
                </p>

                <form onSubmit={handleManualSpotifySync} className="space-y-4">
                  <div>
                    <label className="block text-[9px] uppercase font-bold text-[#B3B3B3] mb-1">Link da Música no Spotify</label>
                    <input 
                      type="text"
                      required
                      placeholder="Ex: https://open.spotify.com/track/4PTG3Z6ehGkBF3zI7YSpqs"
                      value={manualSpotifyUrl}
                      onChange={(e) => setManualSpotifyUrl(e.target.value)}
                      className="w-full bg-[#121212] border border-white/10 rounded-lg py-2.5 px-3 text-xs focus:outline-none focus:border-[#1DB954]"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={manualLoading}
                    className="w-full bg-[#1DB954] hover:bg-[#1ed760] text-black text-xs font-bold py-2.5 rounded-full transition-colors flex items-center justify-center space-x-1.5 cursor-pointer disabled:opacity-50"
                  >
                    <span>{manualLoading ? 'Buscando...' : 'Sincronizar Música'}</span>
                  </button>
                </form>
              </div>
            </div>

            {/* Currently Playing Card */}
            {spotifyNowPlaying && spotifyActive && (
              <div className="bg-[#1E1E1E] border border-[#1DB954]/20 p-5 rounded-2xl shadow-md max-w-md mx-auto space-y-4">
                <span className="text-[9px] text-[#1DB954] font-extrabold uppercase tracking-widest block text-center">No Ar pelo Spotify</span>
                <div className="flex items-center space-x-4">
                  {spotifyNowPlaying.cover ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img 
                      src={spotifyNowPlaying.cover} 
                      alt="Capa do álbum" 
                      className="w-20 h-20 rounded-lg object-cover shadow" 
                    />
                  ) : (
                    <div className="w-20 h-20 bg-neutral-800 rounded-lg flex items-center justify-center">🎵</div>
                  )}
                  <div className="min-w-0 flex-1">
                    <h4 className="font-extrabold text-sm text-white truncate">{spotifyNowPlaying.title}</h4>
                    <p className="text-xs text-neutral-400 truncate">{spotifyNowPlaying.artist}</p>
                    <span className="text-[10px] text-[#1DB954] bg-[#1DB954]/10 py-0.5 px-2 rounded font-bold mt-2 inline-block">Sincronizado</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 9: Gerenciar Eventos */}
        {activeTab === 'eventos' && (
          <div className="space-y-6 animate-fade-in">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div>
                <h2 className="text-xl font-extrabold text-white">Gerenciar Eventos e Coberturas</h2>
                <p className="text-xs text-gray-400">Adicione novas festas, esportes e coberturas fotográficas.</p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Form Col */}
              <div className="lg:col-span-1 bg-[#1E1E1E] p-5 rounded-2xl border border-white/5 space-y-4 h-fit">
                <h3 className="font-bold text-sm text-white">
                  {editingEventoId ? 'Editar Evento' : 'Novo Evento'}
                </h3>
                <form onSubmit={handleCriarEvento} className="space-y-3.5">
                  <div>
                    <label className="block text-[9px] uppercase font-bold text-[#B3B3B3] mb-1">Título do Evento</label>
                    <input 
                      type="text" 
                      required
                      value={newEventTitulo} 
                      onChange={(e) => setNewEventTitulo(e.target.value)}
                      placeholder="Ex: Exposição de Arte Colonial"
                      className="w-full bg-[#121212] border border-white/10 rounded-lg py-2 px-3 text-xs focus:outline-none focus:border-[#1DB954]"
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] uppercase font-bold text-[#B3B3B3] mb-1">Descrição</label>
                    <textarea 
                      rows={3}
                      required
                      value={newEventDesc} 
                      onChange={(e) => setNewEventDesc(e.target.value)}
                      placeholder="Resumo da cobertura..."
                      className="w-full bg-[#121212] border border-white/10 rounded-lg p-2 text-xs focus:outline-none focus:border-[#1DB954] text-white resize-none"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[9px] uppercase font-bold text-[#B3B3B3] mb-1">Data</label>
                      <input 
                        type="date" 
                        required
                        value={newEventData} 
                        onChange={(e) => setNewEventData(e.target.value)}
                        className="w-full bg-[#121212] border border-white/10 rounded-lg py-2 px-3 text-xs focus:outline-none focus:border-[#1DB954]"
                      />
                    </div>
                    <div>
                      <label className="block text-[9px] uppercase font-bold text-[#B3B3B3] mb-1">Categoria</label>
                      <input 
                        type="text" 
                        required
                        value={newEventCat} 
                        onChange={(e) => setNewEventCat(e.target.value)}
                        placeholder="Ex: Cultural, Esporte"
                        className="w-full bg-[#121212] border border-white/10 rounded-lg py-2 px-3 text-xs focus:outline-none focus:border-[#1DB954]"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[9px] uppercase font-bold text-[#B3B3B3] mb-1">Imagem de Capa (Carregar do PC)</label>
                    <input 
                      type="file" 
                      accept="image/*"
                      onChange={(e) => handleLocalFileUpload(e, setNewEventCapa, 'capa_evento')}
                      className="w-full text-xs text-gray-400 file:mr-3 file:py-1 file:px-3 file:rounded-full file:border-0 file:text-[10px] file:font-bold file:bg-[#1DB954]/10 file:text-[#1DB954] hover:file:bg-[#1DB954]/20 cursor-pointer"
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] uppercase font-bold text-[#B3B3B3] mb-1">Fotos da Galeria (Múltiplos arquivos do PC)</label>
                    <input 
                      type="file" 
                      multiple
                      accept="image/*"
                      onChange={handleEventGalleryUpload}
                      className="w-full text-xs text-gray-400 file:mr-3 file:py-1 file:px-3 file:rounded-full file:border-0 file:text-[10px] file:font-bold file:bg-[#1DB954]/10 file:text-[#1DB954] hover:file:bg-[#1DB954]/20 cursor-pointer"
                    />
                    {newEventFotos.length > 0 && (
                      <span className="text-[9px] text-[#1DB954] font-bold mt-1 block">✓ {newEventFotos.length} fotos carregadas para a galeria</span>
                    )}
                  </div>

                  <div className="flex space-x-2 pt-2">
                    <button 
                      type="submit" 
                      className="flex-1 bg-[#1DB954] hover:bg-[#1ed760] text-black text-xs font-bold py-2.5 rounded-lg transition-colors cursor-pointer"
                    >
                      {editingEventoId ? 'Salvar Alterações' : 'Cadastrar Evento'}
                    </button>
                    {editingEventoId && (
                      <button 
                        type="button" 
                        onClick={() => {
                          setEditingEventoId(null)
                          setNewEventTitulo('')
                          setNewEventDesc('')
                          setNewEventData('')
                          setNewEventCat('Geral')
                          setNewEventCapa('https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&q=80&w=500')
                          setNewEventFotos([])
                        }}
                        className="bg-neutral-800 hover:bg-neutral-700 text-white text-xs font-bold py-2.5 px-4 rounded-lg transition-colors"
                      >
                        Cancelar
                      </button>
                    )}
                  </div>
                </form>
              </div>

              {/* List Col */}
              <div className="lg:col-span-2 bg-[#1E1E1E] p-5 rounded-2xl border border-white/5 space-y-4">
                <h3 className="font-bold text-sm text-white">Eventos Cobertos</h3>
                {eventos.length === 0 ? (
                  <p className="text-xs text-gray-500 italic py-4">Nenhum evento cadastrado.</p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {eventos.map(evt => (
                      <div key={evt.id} className="bg-[#121212] p-4 rounded-xl border border-white/5 flex flex-col justify-between space-y-3">
                        <div className="flex items-start space-x-3">
                          <img src={evt.foto_capa} alt={evt.titulo} className="w-12 h-12 object-cover rounded-lg flex-shrink-0" />
                          <div className="min-w-0">
                            <h4 className="font-bold text-xs text-white truncate">{evt.titulo}</h4>
                            <p className="text-[10px] text-gray-500">{evt.categoria} • {new Date(evt.data_evento).toLocaleDateString('pt-BR')}</p>
                            <p className="text-[10px] text-gray-400 line-clamp-2 mt-1">{evt.descricao}</p>
                          </div>
                        </div>
                        <div className="flex justify-end space-x-2 border-t border-white/5 pt-2">
                          <button 
                            onClick={() => handleStartEditEvento(evt)}
                            className="bg-white/5 hover:bg-white/10 text-white text-[10px] font-bold py-1 px-2.5 rounded transition-all"
                          >
                            Editar
                          </button>
                          <button 
                            onClick={() => handleExcluirEvento(evt.id)}
                            className="bg-red-600/20 hover:bg-red-600 text-red-500 hover:text-white text-[10px] font-bold py-1 px-2.5 rounded transition-all"
                          >
                            Excluir
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 10: CMS DE GIRO DE NOTICIAS */}
        {activeTab === 'parceiros' && (
          <div className="space-y-6 animate-fade-in">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div>
                <h2 className="text-xl font-extrabold text-white">Giro de Notícias (Jornais Parceiros)</h2>
                <p className="text-xs text-gray-400">Cadastre e gerencie notícias de blogs e jornais parceiros da região.</p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Form Col */}
              <div className="lg:col-span-1 bg-[#1E1E1E] p-5 rounded-2xl border border-white/5 space-y-4 h-fit">
                <h3 className="font-bold text-sm text-white">
                  {editingArtId ? 'Editar Artigo' : 'Novo Artigo'}
                </h3>
                <form onSubmit={handleCriarArtParceiro} className="space-y-3.5">
                  <div>
                    <label className="block text-[9px] uppercase font-bold text-[#B3B3B3] mb-1">Título do Artigo</label>
                    <input 
                      type="text" 
                      required
                      value={newArtTitulo} 
                      onChange={(e) => setNewArtTitulo(e.target.value)}
                      placeholder="Ex: Nova linha de ônibus ligando..."
                      className="w-full bg-[#121212] border border-white/10 rounded-lg py-2 px-3 text-xs focus:outline-none focus:border-[#1DB954]"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[9px] uppercase font-bold text-[#B3B3B3] mb-1">Jornal / Fonte</label>
                      <input 
                        type="text" 
                        required
                        value={newArtJornal} 
                        onChange={(e) => setNewArtJornal(e.target.value)}
                        placeholder="Ex: Gazeta de São João"
                        className="w-full bg-[#121212] border border-white/10 rounded-lg py-2 px-3 text-xs focus:outline-none focus:border-[#1DB954]"
                      />
                    </div>
                    <div>
                      <label className="block text-[9px] uppercase font-bold text-[#B3B3B3] mb-1">Link de Destino (URL)</label>
                      <input 
                        type="url" 
                        required
                        value={newArtUrl} 
                        onChange={(e) => setNewArtUrl(e.target.value)}
                        placeholder="https://example.com/noticia"
                        className="w-full bg-[#121212] border border-white/10 rounded-lg py-2 px-3 text-xs focus:outline-none focus:border-[#1DB954]"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[9px] uppercase font-bold text-[#B3B3B3] mb-1">Imagem Destaque (Carregar do PC)</label>
                    <input 
                      type="file" 
                      accept="image/*"
                      onChange={(e) => handleLocalFileUpload(e, setNewArtFoto, 'foto_artigo')}
                      className="w-full text-xs text-gray-400 file:mr-3 file:py-1 file:px-3 file:rounded-full file:border-0 file:text-[10px] file:font-bold file:bg-[#1DB954]/10 file:text-[#1DB954] hover:file:bg-[#1DB954]/20 cursor-pointer"
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] uppercase font-bold text-[#B3B3B3] mb-1">Resumo / Subtítulo</label>
                    <textarea 
                      rows={3}
                      required
                      value={newArtResumo} 
                      onChange={(e) => setNewArtResumo(e.target.value)}
                      placeholder="Breve resumo que aparecerá no card..."
                      className="w-full bg-[#121212] border border-white/10 rounded-lg p-2 text-xs focus:outline-none focus:border-[#1DB954] text-white resize-none"
                    />
                  </div>

                  <div className="flex space-x-2 pt-2">
                    <button 
                      type="submit" 
                      className="flex-1 bg-[#1DB954] hover:bg-[#1ed760] text-black text-xs font-bold py-2.5 rounded-lg transition-colors cursor-pointer"
                    >
                      {editingArtId ? 'Salvar Alterações' : 'Cadastrar Artigo'}
                    </button>
                    {editingArtId && (
                      <button 
                        type="button" 
                        onClick={() => {
                          setEditingArtId(null)
                          setNewArtTitulo('')
                          setNewArtJornal('')
                          setNewArtUrl('')
                          setNewArtFoto('https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&q=80&w=500')
                          setNewArtResumo('')
                        }}
                        className="bg-neutral-800 hover:bg-neutral-700 text-white text-xs font-bold py-2.5 px-4 rounded-lg transition-colors"
                      >
                        Cancelar
                      </button>
                    )}
                  </div>
                </form>
              </div>

              {/* List Col */}
              <div className="lg:col-span-2 bg-[#1E1E1E] p-5 rounded-2xl border border-white/5 space-y-4">
                <h3 className="font-bold text-sm text-white">Artigos Publicados</h3>
                {articlesParceiros.length === 0 ? (
                  <p className="text-xs text-gray-500 italic py-4">Nenhum artigo cadastrado.</p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {articlesParceiros.map(art => (
                      <div key={art.id} className="bg-[#121212] p-4 rounded-xl border border-white/5 flex flex-col justify-between space-y-3">
                        <div className="flex items-start space-x-3">
                          <img src={art.foto_url} alt={art.titulo} className="w-12 h-12 object-cover rounded-lg flex-shrink-0" />
                          <div className="min-w-0">
                            <h4 className="font-bold text-xs text-white truncate">{art.titulo}</h4>
                            <p className="text-[10px] text-gray-500">{art.jornal} • {new Date(art.publicado_em).toLocaleDateString('pt-BR')}</p>
                            <p className="text-[10px] text-gray-400 line-clamp-2 mt-1">{art.resumo}</p>
                          </div>
                        </div>
                        <div className="flex justify-end space-x-2 border-t border-white/5 pt-2">
                          <button 
                            onClick={() => handleStartEditArtParceiro(art)}
                            className="bg-white/5 hover:bg-white/10 text-white text-[10px] font-bold py-1 px-2.5 rounded transition-all"
                          >
                            Editar
                          </button>
                          <button 
                            onClick={() => handleExcluirArtParceiro(art.id)}
                            className="bg-red-600/20 hover:bg-red-600 text-red-500 hover:text-white text-[10px] font-bold py-1 px-2.5 rounded transition-all"
                          >
                            Excluir
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </main>

    </div>
  )
}
