'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { Users, ShieldCheck, Heart, Radio, MapPin } from 'lucide-react'
import { db, Locutor, Programa } from '@/lib/db'

export default function Institutional() {
  const [locutores, setLocutores] = useState<Locutor[]>([])
  const [programas, setProgramas] = useState<Programa[]>([])
  const [config, setConfig] = useState<any>(null)

  useEffect(() => {
    db.getLocutores().then(setLocutores)
    db.getProgramas().then(setProgramas)
    db.getConfig().then(setConfig).catch(err => console.error(err))
  }, [])

  return (
    <div id="institucional" className="space-y-8 scroll-mt-24">
      
      {/* 1. About the Radio */}
      <div className="bg-white/70 backdrop-blur-xl border border-white/50 p-6 md:p-8 rounded-[36px] shadow-xl shadow-black/[0.02]">
        <div className="flex items-center space-x-3 mb-5 border-b border-neutral-100 pb-4">
          <div className="p-2.5 bg-[#009E49]/10 rounded-xl">
            <Radio className="w-6 h-6 text-[#009E49]" />
          </div>
          <div>
            <h3 className="font-black text-lg text-[#1C2421] uppercase tracking-wide">
              {config?.sobre_titulo || 'Sobre a Ecológica FM 98,7'}
            </h3>
            <p className="text-xs text-neutral-500 font-medium">Uma história de conexão, cultura e tradição no Campo das Vertentes.</p>
          </div>
        </div>

        <div className="space-y-4 text-xs text-neutral-600 leading-relaxed whitespace-pre-line font-medium">
          {config?.sobre_descricao || (
            <>
              A <strong>Rádio Ecológica FM 98,7</strong> é uma das emissoras mais queridas e tradicionais de São João del-Rei, Minas Gerais. Nascida no final da década de 1990 a partir da fusão da antiga Rádio Ambiental FM com outros projetos comunitários locais, consolidou sua outorga definitiva de funcionamento no ano de 1999.
              <br /><br />
              Desde então, a rádio se dedica a levar informação de utilidade pública, valorização do patrimônio histórico local, cidadania e entretenimento de alto nível para toda a comunidade. Conhecida carinhosamente como &quot;A Rádio dos Grandes Clássicos&quot;, nossa programação musical foca no resgate das canções flashback nacionais e internacionais que marcaram gerações (décadas de 70, 80, 90 e anos 2000), atendendo a um público adulto exigente e qualificado.
            </>
          )}
        </div>

        {/* Mission / Vision / Values */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-6 mt-6 border-t border-neutral-100">
          <div className="p-5 bg-[#F4F6F4]/50 backdrop-blur-md rounded-[24px] border border-neutral-200/30 text-center space-y-3.5 hover:shadow-xl hover:shadow-black/[0.02] hover:-translate-y-1 transition-premium">
            <div className="w-9 h-9 rounded-full bg-[#009E49]/10 text-[#009E49] flex items-center justify-center mx-auto">
              <Heart className="w-4.5 h-4.5 fill-[#009E49]" />
            </div>
            <h4 className="font-extrabold text-[#1C2421] text-xs uppercase tracking-wider">Missão</h4>
            <p className="text-[10px] text-neutral-500 leading-relaxed font-semibold">
              {config?.missao_texto || 'Promover a conscientização ambiental, valorizar o patrimônio de São João del-Rei e unir as famílias por meio de músicas clássicas selecionadas e jornalismo ético.'}
            </p>
          </div>

          <div className="p-5 bg-[#F4F6F4]/50 backdrop-blur-md rounded-[24px] border border-neutral-200/30 text-center space-y-3.5 hover:shadow-xl hover:shadow-black/[0.02] hover:-translate-y-1 transition-premium">
            <div className="w-9 h-9 rounded-full bg-[#009E49]/10 text-[#009E49] flex items-center justify-center mx-auto">
              <ShieldCheck className="w-4.5 h-4.5" />
            </div>
            <h4 className="font-extrabold text-[#1C2421] text-xs uppercase tracking-wider">Valores</h4>
            <p className="text-[10px] text-neutral-500 leading-relaxed font-semibold">
              {config?.valores_texto || 'Respeito ao meio ambiente, preservação histórica, honestidade informativa, cidadania, sustentabilidade e carinho no relacionamento com nossos ouvintes.'}
            </p>
          </div>

          <div className="p-5 bg-[#F4F6F4]/50 backdrop-blur-md rounded-[24px] border border-neutral-200/30 text-center space-y-3.5 hover:shadow-xl hover:shadow-black/[0.02] hover:-translate-y-1 transition-premium">
            <div className="w-9 h-9 rounded-full bg-[#009E49]/10 text-[#009E49] flex items-center justify-center mx-auto">
              <MapPin className="w-4.5 h-4.5" />
            </div>
            <h4 className="font-extrabold text-[#1C2421] text-xs uppercase tracking-wider">Frequência e Alcance</h4>
            <p className="text-[10px] text-neutral-500 leading-relaxed font-semibold">
              {config?.alcance_texto || 'Operando na frequência de 98.7 MHz com antena transmissora de alta qualidade, cobrindo São João del-Rei, Santa Cruz de Minas, Tiradentes e áreas vizinhas.'}
            </p>
          </div>
        </div>
      </div>

      {/* 2. Team of Announcers */}
      <div className="bg-white/70 backdrop-blur-xl border border-white/50 p-6 md:p-8 rounded-[36px] shadow-xl shadow-black/[0.02]">
        <div className="flex items-center space-x-3 mb-6 border-b border-neutral-100 pb-4">
          <div className="p-2.5 bg-[#009E49]/10 rounded-xl">
            <Users className="w-6 h-6 text-[#009E49]" />
          </div>
          <div>
            <h3 className="font-black text-lg text-[#1C2421] uppercase tracking-wide">Nossos Locutores</h3>
            <p className="text-xs text-neutral-500 font-medium">A voz da Rádio Ecológica FM que entra no seu lar todos os dias.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {locutores.map((locutor) => (
            <div 
              key={locutor.id} 
              className="bg-[#F4F6F4]/40 rounded-[28px] p-5.5 border border-neutral-200/20 text-center flex flex-col justify-between items-center group hover:border-[#009E49]/20 hover:bg-white hover:shadow-xl hover:shadow-black/[0.03] hover:-translate-y-1 active:scale-98 transition-premium"
            >
              <div className="flex flex-col items-center space-y-3.5 w-full">
                {/* Photo */}
                <div className="w-20 h-20 rounded-full overflow-hidden border-2 border-neutral-200 group-hover:border-[#009E49] transition-premium bg-neutral-100 shadow-sm flex-shrink-0">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img 
                    src={locutor.foto_url} 
                    alt={locutor.nome} 
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="w-full">
                  <h4 className="font-extrabold text-[#1C2421] text-sm group-hover:text-[#009E49] transition-premium">{locutor.nome}</h4>
                  <p className="text-[10px] text-neutral-500 leading-relaxed mt-1 font-semibold">{locutor.bio}</p>
                  {/* Presenter Programs Link */}
                  {(() => {
                    const locutorProgs = programas.filter(p => p.locutor_id === locutor.id)
                    if (locutorProgs.length === 0) return null
                    return (
                      <div className="mt-3 space-y-1.5 text-center">
                        <span className="text-[9px] uppercase tracking-wider text-[#009E49] font-black block">Apresenta:</span>
                        <div className="flex flex-wrap gap-1 justify-center">
                          {locutorProgs.map(prog => (
                            <Link 
                              key={prog.id} 
                              href={`/programas/${prog.id}`}
                              className="text-[9px] font-extrabold text-neutral-600 bg-neutral-200/50 hover:bg-[#009E49] hover:text-white py-0.5 px-2 rounded-full transition-premium cursor-pointer shadow-xs hover:scale-[1.03]"
                            >
                              {prog.nome}
                            </Link>
                          ))}
                        </div>
                      </div>
                    )
                  })()}
                </div>
              </div>

              {/* Social Links */}
              <div className="flex items-center space-x-3.5 mt-4 pt-3.5 border-t border-neutral-200/50 w-full justify-center">
                {locutor.link_instagram && (
                  <a href={locutor.link_instagram} target="_blank" rel="noopener noreferrer" className="text-neutral-400 hover:text-[#009E49] transition-colors" title="Instagram">
                    <svg className="w-4 h-4 stroke-current fill-none" viewBox="0 0 24 24" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
                      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
                      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
                    </svg>
                  </a>
                )}
                {locutor.link_facebook && (
                  <a href={locutor.link_facebook} target="_blank" rel="noopener noreferrer" className="text-neutral-400 hover:text-[#009E49] transition-colors" title="Facebook">
                    <svg className="w-4 h-4 stroke-current fill-none" viewBox="0 0 24 24" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"></path>
                    </svg>
                  </a>
                )}
                {locutor.link_twitter && (
                  <a href={locutor.link_twitter} target="_blank" rel="noopener noreferrer" className="text-neutral-400 hover:text-[#009E49] transition-colors" title="Twitter/X">
                    <svg className="w-4 h-4 stroke-current fill-none" viewBox="0 0 24 24" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z"></path>
                    </svg>
                  </a>
                )}
              </div>

            </div>
          ))}
        </div>
      </div>

    </div>
  )
}
