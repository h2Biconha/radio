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
    <div className="py-8 px-4 md:px-8 space-y-10 max-w-7xl mx-auto">
      {/* Back link */}
      <div className="flex items-center space-x-2">
        <Link 
          href="/" 
          className="flex items-center space-x-1.5 text-xs font-bold text-neutral-500 hover:text-[#009E49] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Voltar ao início</span>
        </Link>
      </div>

      {/* Page Header */}
      <div className="bg-white border border-neutral-200/60 p-6 md:p-8 rounded-3xl shadow-sm flex items-center space-x-3">
        <div className="p-2 bg-[#009E49]/10 rounded-xl">
          <Users className="w-6 h-6 text-[#009E49]" />
        </div>
        <div>
          <h1 className="font-black text-2xl md:text-3xl text-[#1C2421]">Nossa Equipe & Programação</h1>
          <p className="text-xs text-neutral-500">
            Conheça as vozes da Ecológica FM e confira nossa grade completa de horários.
          </p>
        </div>
      </div>

      {/* Announcers & About block */}
      <Institutional />

      {/* Weekly Grade Details */}
      <section id="grade-semanal" className="bg-white border border-neutral-200/60 p-6 md:p-8 rounded-3xl shadow-sm scroll-mt-24">
        <div className="flex items-center space-x-3 mb-6 border-b border-neutral-100 pb-4">
          <div className="p-2 bg-[#009E49]/10 rounded-xl">
            <Calendar className="w-6 h-6 text-[#009E49]" />
          </div>
          <div>
            <h3 className="font-extrabold text-lg text-[#1C2421]">Grade Horária Semanal</h3>
            <p className="text-xs text-neutral-500">Horários e locutores de toda a nossa programação de segunda a sábado.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4">
          {['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'].map((diaNome, idx) => {
            const diaNum = idx + 1 // 1 (Seg) a 6 (Sab)
            const diaProgramas = grade.filter(g => g.dia_semana === diaNum).sort((a, b) => a.hora_inicio.localeCompare(b.hora_inicio))

            return (
              <div key={diaNome} className="bg-[#F4F6F4] p-4 rounded-2xl border border-neutral-200/40 space-y-3 flex flex-col shadow-sm">
                <h4 className="font-extrabold text-[#009E49] text-xs uppercase tracking-widest text-center border-b border-neutral-200/50 pb-2">
                  {diaNome}
                </h4>
                <div className="space-y-2.5 flex-1">
                  {diaProgramas.length === 0 ? (
                    <div className="text-[10px] text-neutral-400 text-center py-6 italic">
                      Músicas automáticas
                    </div>
                  ) : (
                    diaProgramas.map(g => (
                      <Link 
                        key={g.id} 
                        href={`/programas/${g.programa_id}`}
                        className="block p-2.5 bg-white border border-neutral-200/40 rounded-xl space-y-1 shadow-sm hover:border-[#009E49]/60 hover:shadow-md transition-all hover:scale-[1.03] text-left cursor-pointer group"
                      >
                        <div className="text-[9px] font-bold text-[#009E49] flex items-center space-x-1">
                          <Clock className="w-2.5 h-2.5" />
                          <span>{g.hora_inicio} - {g.hora_fim}</span>
                        </div>
                        <h5 className="font-bold text-[#1C2421] text-[11px] truncate leading-tight group-hover:text-[#009E49] transition-colors">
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
