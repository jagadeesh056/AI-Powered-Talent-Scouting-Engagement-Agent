'use client'

import React, { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'

interface ScoreResult {
  candidate_id: string
  candidate_name: string
  overall_score: number
  match_score: number
  culture_fit: number
  growth_potential: number
  fit_level: 'excellent' | 'good' | 'fair' | 'poor'
  recommendation: string
  ranked_position: number
}

interface ScoredResultsProps {
  results: ScoreResult[]
  onProceedToOutreach: () => void
}

export default function ScoredResults({ results, onProceedToOutreach }: ScoredResultsProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null)

  const getFitColor = (level: string) => {
    switch (level) {
      case 'excellent':
        return { bg: 'bg-green-900/30', text: 'text-green-300', badge: 'bg-green-900 text-green-300' }
      case 'good':
        return { bg: 'bg-blue-900/30', text: 'text-blue-300', badge: 'bg-blue-900 text-blue-300' }
      case 'fair':
        return { bg: 'bg-yellow-900/30', text: 'text-yellow-300', badge: 'bg-yellow-900 text-yellow-300' }
      default:
        return { bg: 'bg-red-900/30', text: 'text-red-300', badge: 'bg-red-900 text-red-300' }
    }
  }

  const getScoreCircle = (score: number) => {
    const colors = [
      'text-green-400',
      'text-blue-400',
      'text-yellow-400',
      'text-orange-400',
      'text-red-400',
    ]
    if (score >= 90) return colors[0]
    if (score >= 75) return colors[1]
    if (score >= 60) return colors[2]
    if (score >= 45) return colors[3]
    return colors[4]
  }

  return (
    <div className="space-y-6">
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-white mb-2">AI-Ranked Candidates</h2>
        <p className="text-slate-400">
          Candidates ranked by overall suitability based on skills, experience, cultural fit, and growth potential
        </p>
      </div>

      <div className="space-y-4">
        {results.map((result) => {
          const colors = getFitColor(result.fit_level)
          const isExpanded = expandedId === result.candidate_id

          return (
            <Card
              key={result.candidate_id}
              className="bg-slate-800 border-slate-700 hover:border-slate-600 transition cursor-pointer"
              onClick={() => setExpandedId(isExpanded ? null : result.candidate_id)}
            >
              <div className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center gap-4">
                    <div className={`text-4xl font-bold ${getScoreCircle(result.overall_score)}`}>
                      {result.ranked_position}
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-white">{result.candidate_name}</h3>
                      <span className={`inline-block mt-1 px-3 py-1 rounded-full text-xs font-semibold ${colors.badge}`}>
                        {result.fit_level.charAt(0).toUpperCase() + result.fit_level.slice(1)} Fit
                      </span>
                    </div>
                  </div>

                  <div className="text-right">
                    <div className={`text-4xl font-bold ${getScoreCircle(result.overall_score)}`}>
                      {result.overall_score.toFixed(1)}
                    </div>
                    <p className="text-xs text-slate-400">Overall Score</p>
                  </div>
                </div>

                <div className="mb-4">
                  <p className="text-slate-300 italic">{result.recommendation}</p>
                </div>

                {/* Score Breakdown */}
                <div className="grid grid-cols-3 gap-4 mb-4">
                  <div className="bg-slate-700/50 p-3 rounded-lg">
                    <p className="text-xs text-slate-400 mb-1">Skill Match</p>
                    <p className="text-lg font-bold text-white">{result.match_score.toFixed(1)}</p>
                  </div>
                  <div className="bg-slate-700/50 p-3 rounded-lg">
                    <p className="text-xs text-slate-400 mb-1">Culture Fit</p>
                    <p className="text-lg font-bold text-white">{result.culture_fit.toFixed(1)}</p>
                  </div>
                  <div className="bg-slate-700/50 p-3 rounded-lg">
                    <p className="text-xs text-slate-400 mb-1">Growth Potential</p>
                    <p className="text-lg font-bold text-white">{result.growth_potential.toFixed(1)}</p>
                  </div>
                </div>

                {/* Expanded Details */}
                {isExpanded && (
                  <div className="mt-6 pt-6 border-t border-slate-700 space-y-4">
                    <div>
                      <h4 className="text-sm font-semibold text-slate-300 mb-2">Score Breakdown</h4>
                      <div className="space-y-2">
                        <div>
                          <div className="flex justify-between text-xs mb-1">
                            <span className="text-slate-400">Skill Match</span>
                            <span className="text-slate-300">{result.match_score.toFixed(1)}%</span>
                          </div>
                          <div className="w-full bg-slate-700 rounded-full h-2">
                            <div
                              className="bg-blue-500 h-2 rounded-full"
                              style={{ width: `${result.match_score}%` }}
                            />
                          </div>
                        </div>
                        <div>
                          <div className="flex justify-between text-xs mb-1">
                            <span className="text-slate-400">Cultural Fit</span>
                            <span className="text-slate-300">{result.culture_fit.toFixed(1)}%</span>
                          </div>
                          <div className="w-full bg-slate-700 rounded-full h-2">
                            <div
                              className="bg-purple-500 h-2 rounded-full"
                              style={{ width: `${result.culture_fit}%` }}
                            />
                          </div>
                        </div>
                        <div>
                          <div className="flex justify-between text-xs mb-1">
                            <span className="text-slate-400">Growth Potential</span>
                            <span className="text-slate-300">{result.growth_potential.toFixed(1)}%</span>
                          </div>
                          <div className="w-full bg-slate-700 rounded-full h-2">
                            <div
                              className="bg-amber-500 h-2 rounded-full"
                              style={{ width: `${result.growth_potential}%` }}
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </Card>
          )
        })}
      </div>

      <Button
        onClick={onProceedToOutreach}
        className="w-full bg-green-600 hover:bg-green-700 text-white py-6 text-lg"
      >
        Proceed to Outreach Simulation →
      </Button>
    </div>
  )
}
