'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { Calendar, Clock, ArrowLeft, Users } from 'lucide-react'
import { db, GradeProgramacao } from '@/lib/db'
import Institutional from '@/components/Institutional'

export default function EquipePage() {
  const [grade, setGrade] = useState<GradeProgramacao[]>([])

  useEffect(() => {
    db.getGrade().then(setGrade)
  }, [])

  return (
    <div className="py-8 px-4 md:px-8 space-y-10 max-w-7xl mx-auto relative z-10">
      {/* Back link */}
      <div className="flex items-center space-x-2">
        <Link 
          href="/" 
          className="flex items-center space-x-1.5 text-xs font-bold text-neutral-400 hover:text-[#00E676] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Voltar ao início</span>
        </Link>
      </div>

      {/* Page Header */}
      <div className="bg-white/5 border border-white/5 p-6 md:p-8 rounded-3xl shadow-2xl flex items-center space-x-4">
        <div className="p-3 bg-[#00E676]/10 rounded-xl">
          <Users className="w-6 h-6 text-[#00E676]" />
        </div>
        <div>
          <h1 className="font-black text-2xl md:text-3xl text-white">Nossa Equipe & Programação</h1>
          <p className="text-xs text-neutral-400 mt-1">
            Conheça as vozes da Ecológica FM e confira nossa grade completa de horários.
          </p>
        </div>
      </div>

      {/* Announcers & About block */}
      <Institutional />

      {/* Weekly Grade Details */}
      <section id="grade-semanal" className="glass border border-white/5 p-6 md:p-8 rounded-3xl shadow-2xl scroll-mt-24">
        <div className="flex items-center space-x-3 mb-6 border-b border-white/5 pb-4">
          <div className="p-3 bg-[#00E676]/10 rounded-xl">
            <Calendar className="w-6 h-6 text-[#00E676]" />
          </div>
          <div>
            <h3 className="font-extrabold text-lg text-white">Grade Horária Semanal</h3>
            <p className="text-xs text-neutral-400">Horários e locutores de toda a nossa programação de segunda a sábado.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4">
          {['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'].map((diaNome, idx) => {
            const diaNum = idx + 1 // 1 (Seg) a 6 (Sab)
            const diaProgramas = grade.filter(g => g.dia_semana === diaNum).sort((a, b) => a.hora_inicio.localeCompare(b.hora_inicio))

            return (
              <div key={diaNome} className="bg-white/5 p-4 rounded-2xl border border-white/5 space-y-3 flex flex-col shadow-lg">
                <h4 className="font-extrabold text-[#00E676] text-xs uppercase tracking-widest text-center border-b border-white/5 pb-2">
                  {diaNome}
                </h4>
                <div className="space-y-2.5 flex-1">
                  {diaProgramas.length === 0 ? (
                    <div className="text-[10px] text-neutral-500 text-center py-6 italic">
                      Músicas automáticas
                    </div>
                  ) : (
                    diaProgramas.map(g => (
                      <Link 
                        key={g.id} 
                        href={`/programas/${g.programa_id}`}
                        className="block p-2.5 bg-neutral-900/60 border border-white/5 rounded-xl space-y-1 shadow-md hover:border-[#00E676]/40 hover:shadow-lg transition-all hover:scale-[1.03] text-left cursor-pointer group"
                      >
                        <div className="text-[9px] font-bold text-[#00E676] flex items-center space-x-1">
                          <Clock className="w-2.5 h-2.5" />
                          <span>{g.hora_inicio} - {g.hora_fim}</span>
                        </div>
                        <h5 className="font-bold text-white text-[11px] truncate leading-tight group-hover:text-[#00E676] transition-colors">
                          {g.programa?.nome}
                        </h5>
                        <p className="text-[9px] text-neutral-400 truncate">
                          {g.programa?.locutor?.nome}
                        </p>
                      </Link>
                    ))
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </section>
    </div>
  )
}
