'use client'

import React from 'react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Spinner } from '@/components/ui/spinner'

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

interface MatchResultsProps {
  jd: ParsedJD
  matches: MatchResult[]
  isLoading: boolean
  onProceedToScoring: () => void
}

export default function MatchResults({
  jd,
  matches,
  isLoading,
  onProceedToScoring,
}: MatchResultsProps) {
  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-400'
    if (score >= 60) return 'text-yellow-400'
    if (score >= 40) return 'text-orange-400'
    return 'text-red-400'
  }

  const getScoreBg = (score: number) => {
    if (score >= 80) return 'bg-green-900/20'
    if (score >= 60) return 'bg-yellow-900/20'
    if (score >= 40) return 'bg-orange-900/20'
    return 'bg-red-900/20'
  }

  return (
    <div className="space-y-6">
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-white mb-2">Candidate Matching Results</h2>
        <div className="space-y-2">
          <p className="text-slate-300">
            <span className="font-semibold">Position:</span> {jd.title} at {jd.company}
          </p>
          <p className="text-slate-300">
            <span className="font-semibold">Required Skills:</span> {jd.required_skills.join(', ')}
          </p>
          <p className="text-slate-300">
            <span className="font-semibold">Experience Required:</span> {jd.required_experience_years}+ years
          </p>
        </div>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Spinner className="mr-2" />
          <span className="text-slate-300">Matching candidates...</span>
        </div>
      ) : (
        <>
          <div className="space-y-4">
            {matches.map((match, index) => (
              <Card
                key={match.candidate_id}
                className="bg-slate-800 border-slate-700 hover:border-slate-600 transition"
              >
                <div className="p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <div className="flex items-center gap-3">
                        <span className="text-slate-400 font-semibold">#{index + 1}</span>
                        <h3 className="text-xl font-bold text-white">{match.candidate_name}</h3>
                      </div>
                    </div>
                    <div className={`text-right ${getScoreBg(match.match_score)} px-4 py-2 rounded-lg`}>
                      <div className={`text-2xl font-bold ${getScoreColor(match.match_score)}`}>
                        {match.match_score.toFixed(1)}%
                      </div>
                      <p className="text-xs text-slate-400">Match Score</p>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <p className="text-slate-300 text-sm mb-2">{match.match_details}</p>
                    </div>

                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <h4 className="text-sm font-semibold text-green-400 mb-2">
                          Matched Skills ({match.matched_skills.length})
                        </h4>
                        <div className="flex flex-wrap gap-2">
                          {match.matched_skills.length > 0 ? (
                            match.matched_skills.map((skill) => (
                              <span
                                key={skill}
                                className="px-3 py-1 bg-green-900/30 text-green-300 rounded-full text-xs font-medium"
                              >
                                {skill}
                              </span>
                            ))
                          ) : (
                            <span className="text-slate-500 text-sm">No matched skills</span>
                          )}
                        </div>
                      </div>

                      <div>
                        <h4 className="text-sm font-semibold text-orange-400 mb-2">
                          Missing Skills ({match.missing_skills.length})
                        </h4>
                        <div className="flex flex-wrap gap-2">
                          {match.missing_skills.length > 0 ? (
                            match.missing_skills.map((skill) => (
                              <span
                                key={skill}
                                className="px-3 py-1 bg-orange-900/30 text-orange-300 rounded-full text-xs font-medium"
                              >
                                {skill}
                              </span>
                            ))
                          ) : (
                            <span className="text-slate-500 text-sm">All skills matched!</span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 text-sm">
                      <span className={match.experience_match ? 'text-green-400' : 'text-orange-400'}>
                        {match.experience_match ? '✓' : '⚠'}
                      </span>
                      <span className="text-slate-300">Experience: {match.experience_match ? 'Meets requirement' : 'Below requirement'}</span>
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>

          <Button
            onClick={onProceedToScoring}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white py-6 text-lg"
          >
            Proceed to AI Scoring & Ranking →
          </Button>
        </>
      )}
    </div>
  )
}
