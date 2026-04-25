'use client'

import React, { useState } from 'react'
import JDUploader from './JDUploader'
import MatchResults from './MatchResults'
import ScoredResults from './ScoredResults'
import OutreachSimulator from './OutreachSimulator'
import Header from './Header'

type AppStep = 'upload' | 'matching' | 'scoring' | 'outreach'

interface ParsedJD {
  title: string
  company: string
  description: string
  required_skills: string[]
  required_experience_years: number
  location?: string
  salary_range?: string
  job_type?: string
}

interface MatchResult {
  candidate_id: string
  candidate_name: string
  match_score: number
  matched_skills: string[]
  missing_skills: string[]
  experience_match: boolean
  match_details: string
  jd: ParsedJD
}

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

export default function TalentScoutingApp() {
  const [currentStep, setCurrentStep] = useState<AppStep>('upload')
  const [parsedJD, setParsedJD] = useState<ParsedJD | null>(null)
  const [matchResults, setMatchResults] = useState<MatchResult[]>([])
  const [scoredResults, setScoredResults] = useState<ScoreResult[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleJDParsed = async (jd: ParsedJD) => {
    setParsedJD(jd)
    setCurrentStep('matching')
    
    // Automatically match candidates
    try {
      setIsLoading(true)
      setError(null)
      
      const response = await fetch('http://localhost:8000/match-candidates', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(jd),
      })
      
      if (!response.ok) {
        throw new Error('Failed to match candidates')
      }
      
      const data = await response.json()
      setMatchResults(data.matches)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
      console.error('Matching error:', err)
    } finally {
      setIsLoading(false)
    }
  }

  const handleScoreMatches = async () => {
    if (matchResults.length === 0) return
    
    try {
      setIsLoading(true)
      setError(null)
      
      const response = await fetch('http://localhost:8000/score-matches', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(matchResults),
      })
      
      if (!response.ok) {
        throw new Error('Failed to score candidates')
      }
      
      const data = await response.json()
      setScoredResults(data.scored_matches)
      setCurrentStep('scoring')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
      console.error('Scoring error:', err)
    } finally {
      setIsLoading(false)
    }
  }

  const handleStartOutreach = () => {
    setCurrentStep('outreach')
  }

  const handleReset = () => {
    setCurrentStep('upload')
    setParsedJD(null)
    setMatchResults([])
    setScoredResults([])
    setError(null)
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header onReset={handleReset} />
      
      <div className="flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          {error && (
            <div className="mb-6 p-4 bg-red-900/20 border border-red-800 rounded-lg text-red-200">
              <p className="font-semibold">Error</p>
              <p>{error}</p>
            </div>
          )}

          {currentStep === 'upload' && (
            <JDUploader onJDParsed={handleJDParsed} isLoading={isLoading} />
          )}

          {currentStep === 'matching' && parsedJD && (
            <MatchResults
              jd={parsedJD}
              matches={matchResults}
              isLoading={isLoading}
              onProceedToScoring={handleScoreMatches}
            />
          )}

          {currentStep === 'scoring' && scoredResults.length > 0 && (
            <ScoredResults
              results={scoredResults}
              onProceedToOutreach={handleStartOutreach}
            />
          )}

          {currentStep === 'outreach' && scoredResults.length > 0 && (
            <OutreachSimulator
              candidates={scoredResults}
              onBack={() => setCurrentStep('scoring')}
            />
          )}
        </div>
      </div>
    </div>
  )
}
