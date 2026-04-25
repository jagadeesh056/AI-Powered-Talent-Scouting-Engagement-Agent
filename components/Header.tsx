'use client'

import React from 'react'
import { Button } from '@/components/ui/button'

interface HeaderProps {
  onReset: () => void
}

export default function Header({ onReset }: HeaderProps) {
  return (
    <header className="bg-slate-900/80 backdrop-blur border-b border-slate-700 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-white">Talent Scouting Agent</h1>
          <p className="text-slate-400 text-sm">AI-powered candidate matching and ranking</p>
        </div>
        <Button
          onClick={onReset}
          variant="outline"
          className="bg-slate-800 border-slate-600 text-slate-100 hover:bg-slate-700"
        >
          Start Over
        </Button>
      </div>
    </header>
  )
}
