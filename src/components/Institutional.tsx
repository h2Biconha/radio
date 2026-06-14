'use client'

import React, { useState, useEffect } from 'react'
import { Info, Users, ShieldCheck, Heart, Radio, MapPin } from 'lucide-react'
import { db, Locutor } from '@/lib/db'

export default function Institutional() {
  const [locutores, setLocutores] = useState<Locutor[]>([])

  useEffect(() => {
    db.getLocutores().then(setLocutores)
  }, [])

  return (
    <div id="institucional" className="space-y-6 scroll-mt-6">
      
      {/* 1. About the Radio */}
      <div className="bg-[#1E1E1E] border border-white/5 p-6 rounded-2xl shadow-xl glass">
        <div className="flex items-center space-x-3 mb-4">
          <div className="p-2 bg-[#1DB954]/10 rounded-lg">
            <Radio className="w-6 h-6 text-[#1DB954]" />
          </div>
          <div>
            <h3 className="font-extrabold text-lg text-white">Sobre a Ecológica FM 98,7</h3>
            <p className="text-xs text-[#B3B3B3]">Uma história de conexão, cultura e tradição no Campo das Vertentes.</p>
          </div>
        </div>

        <div className="space-y-4 text-xs text-[#B3B3B3] leading-relaxed">
          <p>
            A **Rádio Ecológica FM 98,7** é uma das emissoras mais queridas e tradicionais de São João del-Rei, Minas Gerais. Nascida no final da década de 1990 a partir da fusão da antiga Rádio Ambiental FM com outros projetos comunitários locais, consolidou sua outorga definitiva de funcionamento no ano de 1999.
          </p>
          <p>
            Desde então, a rádio se dedica a levar informação de utilidade pública, valorização do patrimônio histórico local, cidadania e entretenimento de alto nível para toda a comunidade. Conhecida carinhosamente como **"A Rádio dos Grandes Clássicos"**, nossa programação musical foca no resgate das canções flashback nacionais e internacionais que marcaram gerações (décadas de 70, 80, 90 e anos 2000), atendendo a um público adulto exigente e qualificado.
          </p>
        </div>

        {/* Mission / Vision / Values */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-6 mt-4 border-t border-white/5">
          <div className="p-4 bg-[#121212] rounded-xl border border-white/5 text-center space-y-2">
            <div className="w-8 h-8 rounded-full bg-[#1DB954]/10 text-[#1DB954] flex items-center justify-center mx-auto">
              <Heart className="w-4 h-4 fill-[#1DB954]" />
            </div>
            <h4 className="font-bold text-white text-xs">Missão</h4>
            <p className="text-[10px] text-[#B3B3B3] leading-relaxed">
              Promover a conscientização ambiental, valorizar o patrimônio de São João del-Rei e unir as famílias por meio de músicas clássicas selecionadas e jornalismo ético.
            </p>
          </div>

          <div className="p-4 bg-[#121212] rounded-xl border border-white/5 text-center space-y-2">
            <div className="w-8 h-8 rounded-full bg-[#1DB954]/10 text-[#1DB954] flex items-center justify-center mx-auto">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <h4 className="font-bold text-white text-xs">Valores</h4>
            <p className="text-[10px] text-[#B3B3B3] leading-relaxed">
              Respeito ao meio ambiente, preservação histórica, honestidade informativa, cidadania, sustentabilidade e carinho no relacionamento com nossos ouvintes.
            </p>
          </div>

          <div className="p-4 bg-[#121212] rounded-xl border border-white/5 text-center space-y-2">
            <div className="w-8 h-8 rounded-full bg-[#1DB954]/10 text-[#1DB954] flex items-center justify-center mx-auto">
              <MapPin className="w-4 h-4" />
            </div>
            <h4 className="font-bold text-white text-xs">Frequência e Alcance</h4>
            <p className="text-[10px] text-[#B3B3B3] leading-relaxed">
              Operando na frequência de **98.7 MHz** com antena transmissora de alta qualidade, cobrindo São João del-Rei, Santa Cruz de Minas, Tiradentes e áreas vizinhas.
            </p>
          </div>
        </div>
      </div>

      {/* 2. Team of Announcers */}
      <div className="bg-[#1E1E1E] border border-white/5 p-6 rounded-2xl shadow-xl glass">
        <div className="flex items-center space-x-3 mb-6">
          <div className="p-2 bg-[#1DB954]/10 rounded-lg">
            <Users className="w-6 h-6 text-[#1DB954]" />
          </div>
          <div>
            <h3 className="font-extrabold text-lg text-white">Nossos Locutores</h3>
            <p className="text-xs text-[#B3B3B3]">A voz da Rádio Ecológica FM que entra no seu lar todos os dias.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {locutores.map((locutor) => (
            <div 
              key={locutor.id} 
              className="bg-[#121212] rounded-xl p-4 border border-white/5 text-center flex flex-col justify-between items-center group hover:border-[#1DB954]/40 transition-colors duration-200"
            >
              <div className="flex flex-col items-center space-y-3">
                {/* Photo */}
                <div className="w-20 h-20 rounded-full overflow-hidden border-2 border-white/10 group-hover:border-[#1DB954] transition-colors bg-neutral-900 shadow-md">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img 
                    src={locutor.foto_url} 
                    alt={locutor.nome} 
                    className="w-full h-full object-cover"
                  />
                </div>
                <div>
                  <h4 className="font-bold text-white text-sm group-hover:text-[#1DB954] transition-colors">{locutor.nome}</h4>
                  <p className="text-[10px] text-[#B3B3B3] leading-relaxed mt-1">{locutor.bio}</p>
                </div>
              </div>

              {/* Social Links */}
              <div className="flex items-center space-x-3 mt-4 pt-3 border-t border-white/5 w-full justify-center">
                {locutor.link_instagram && (
                  <a href={locutor.link_instagram} target="_blank" rel="noopener noreferrer" className="text-gray-500 hover:text-white transition-colors" title="Instagram">
                    <svg className="w-4 h-4 stroke-current fill-none" viewBox="0 0 24 24" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
                      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
                      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
                    </svg>
                  </a>
                )}
                {locutor.link_facebook && (
                  <a href={locutor.link_facebook} target="_blank" rel="noopener noreferrer" className="text-gray-500 hover:text-white transition-colors" title="Facebook">
                    <svg className="w-4 h-4 stroke-current fill-none" viewBox="0 0 24 24" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"></path>
                    </svg>
                  </a>
                )}
                {locutor.link_twitter && (
                  <a href={locutor.link_twitter} target="_blank" rel="noopener noreferrer" className="text-gray-500 hover:text-white transition-colors" title="Twitter/X">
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
