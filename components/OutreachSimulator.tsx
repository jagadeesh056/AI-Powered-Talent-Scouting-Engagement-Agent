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

interface OutreachSimulatorProps {
  candidates: ScoreResult[]
  onBack: () => void
}

interface OutreachStatus {
  [key: string]: 'pending' | 'sent' | 'responded' | 'rejected'
}

const generateOutreachEmail = (candidate: ScoreResult): string => {
  return `Subject: Exciting Opportunity - Your Experience Matches Perfectly

Dear ${candidate.candidate_name},

I hope this message finds you well. We've identified you as an excellent match for an exciting opportunity within our organization.

Your background and experience align remarkably well with our current needs, particularly your demonstrated expertise and commitment to excellence. We believe you could make a significant impact on our team.

Key reasons we're reaching out:
• Your overall qualifications score: ${candidate.overall_score.toFixed(1)}/100
• Strong cultural alignment and team fit
• Demonstrated growth potential in your field
• Relevant experience and skill set

We would love to discuss this opportunity with you further. Would you be available for a brief 20-minute call next week?

Looking forward to hearing from you!

Best regards,
Talent Scouting Team`
}

export default function OutreachSimulator({
  candidates,
  onBack,
}: OutreachSimulatorProps) {
  const [outreachStatus, setOutreachStatus] = useState<OutreachStatus>({})
  const [selectedCandidate, setSelectedCandidate] = useState<string | null>(null)
  const [emailPreview, setEmailPreview] = useState<string | null>(null)

  const handleSendOutreach = (candidateId: string, candidate: ScoreResult) => {
    setOutreachStatus((prev) => ({
      ...prev,
      [candidateId]: 'sent',
    }))
  }

  const handleSimulateResponse = (candidateId: string) => {
    const statuses: Array<'responded' | 'rejected'> = ['responded', 'rejected']
    const randomStatus = statuses[Math.floor(Math.random() * statuses.length)]
    
    setOutreachStatus((prev) => ({
      ...prev,
      [candidateId]: randomStatus,
    }))
  }

  const handlePreviewEmail = (candidate: ScoreResult) => {
    setEmailPreview(generateOutreachEmail(candidate))
    setSelectedCandidate(candidate.candidate_id)
  }

  const getStatusIcon = (status?: string) => {
    switch (status) {
      case 'sent':
        return '📤'
      case 'responded':
        return '✅'
      case 'rejected':
        return '❌'
      default:
        return '⏳'
    }
  }

  const getStatusColor = (status?: string) => {
    switch (status) {
      case 'sent':
        return 'bg-blue-900/30 text-blue-300'
      case 'responded':
        return 'bg-green-900/30 text-green-300'
      case 'rejected':
        return 'bg-red-900/30 text-red-300'
      default:
        return 'bg-slate-700/50 text-slate-300'
    }
  }

  const stats = {
    total: candidates.length,
    sent: Object.values(outreachStatus).filter((s) => s === 'sent' || s === 'responded' || s === 'rejected').length,
    responded: Object.values(outreachStatus).filter((s) => s === 'responded').length,
    rejected: Object.values(outreachStatus).filter((s) => s === 'rejected').length,
  }

  return (
    <div className="space-y-6">
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-white mb-2">Outreach Simulation</h2>
        <p className="text-slate-400">Simulate sending personalized outreach to your top candidates</p>
      </div>

      {/* Stats Dashboard */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <Card className="bg-slate-800 border-slate-700 p-4">
          <p className="text-slate-400 text-sm mb-1">Total Candidates</p>
          <p className="text-3xl font-bold text-white">{stats.total}</p>
        </Card>
        <Card className="bg-slate-800 border-slate-700 p-4">
          <p className="text-slate-400 text-sm mb-1">Outreach Sent</p>
          <p className="text-3xl font-bold text-blue-400">{stats.sent}</p>
        </Card>
        <Card className="bg-slate-800 border-slate-700 p-4">
          <p className="text-slate-400 text-sm mb-1">Responded</p>
          <p className="text-3xl font-bold text-green-400">{stats.responded}</p>
        </Card>
        <Card className="bg-slate-800 border-slate-700 p-4">
          <p className="text-slate-400 text-sm mb-1">Rejected</p>
          <p className="text-3xl font-bold text-red-400">{stats.rejected}</p>
        </Card>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Candidates List */}
        <div className="lg:col-span-2 space-y-4">
          {candidates.map((candidate) => {
            const status = outreachStatus[candidate.candidate_id]
            return (
              <Card
                key={candidate.candidate_id}
                className="bg-slate-800 border-slate-700 p-6"
              >
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-lg font-bold text-white">{candidate.candidate_name}</h3>
                    <p className="text-slate-400 text-sm">Rank #{candidate.ranked_position}</p>
                  </div>
                  <div className={`px-3 py-1 rounded-full text-sm font-semibold ${getStatusColor(status)}`}>
                    {getStatusIcon(status)} {status ? status.charAt(0).toUpperCase() + status.slice(1) : 'Pending'}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 mb-4">
                  <div className="bg-slate-700/50 p-2 rounded">
                    <p className="text-xs text-slate-400">Overall Score</p>
                    <p className="text-lg font-bold text-white">{candidate.overall_score.toFixed(1)}</p>
                  </div>
                  <div className="bg-slate-700/50 p-2 rounded">
                    <p className="text-xs text-slate-400">Fit Level</p>
                    <p className="text-lg font-bold capitalize text-blue-400">{candidate.fit_level}</p>
                  </div>
                </div>

                <p className="text-slate-300 text-sm mb-4">{candidate.recommendation}</p>

                <div className="flex gap-2">
                  {!status || status === 'pending' ? (
                    <>
                      <Button
                        onClick={() => handlePreviewEmail(candidate)}
                        variant="outline"
                        size="sm"
                        className="flex-1 bg-slate-700 border-slate-600 hover:bg-slate-600"
                      >
                        Preview Email
                      </Button>
                      <Button
                        onClick={() => handleSendOutreach(candidate.candidate_id, candidate)}
                        size="sm"
                        className="flex-1 bg-blue-600 hover:bg-blue-700"
                      >
                        Send Outreach
                      </Button>
                    </>
                  ) : status === 'sent' ? (
                    <Button
                      onClick={() => handleSimulateResponse(candidate.candidate_id)}
                      size="sm"
                      className="w-full bg-amber-600 hover:bg-amber-700"
                    >
                      Simulate Response
                    </Button>
                  ) : null}
                </div>
              </Card>
            )
          })}
        </div>

        {/* Email Preview */}
        <div>
          <Card className="bg-slate-800 border-slate-700 sticky top-20">
            <div className="p-6">
              <h3 className="text-lg font-bold text-white mb-4">Email Preview</h3>
              {emailPreview ? (
                <div className="bg-slate-900 p-4 rounded-lg text-sm text-slate-300 max-h-96 overflow-y-auto whitespace-pre-wrap">
                  {emailPreview}
                </div>
              ) : (
                <p className="text-slate-400 text-sm">Select a candidate to preview their personalized email</p>
              )}
            </div>
          </Card>
        </div>
      </div>

      {/* Engagement Summary */}
      <Card className="bg-slate-800 border-slate-700 p-6">
        <h3 className="text-lg font-bold text-white mb-4">Engagement Summary</h3>
        <div className="grid md:grid-cols-3 gap-4">
          <div>
            <p className="text-slate-400 text-sm mb-2">Response Rate</p>
            <p className="text-2xl font-bold text-white">
              {stats.sent > 0 ? ((stats.responded / stats.sent) * 100).toFixed(0) : 0}%
            </p>
            <p className="text-xs text-slate-500">{stats.responded} of {stats.sent} responded</p>
          </div>
          <div>
            <p className="text-slate-400 text-sm mb-2">Rejection Rate</p>
            <p className="text-2xl font-bold text-white">
              {stats.sent > 0 ? ((stats.rejected / stats.sent) * 100).toFixed(0) : 0}%
            </p>
            <p className="text-xs text-slate-500">{stats.rejected} of {stats.sent} rejected</p>
          </div>
          <div>
            <p className="text-slate-400 text-sm mb-2">Pending Responses</p>
            <p className="text-2xl font-bold text-white">{stats.sent - stats.responded - stats.rejected}</p>
            <p className="text-xs text-slate-500">Awaiting feedback</p>
          </div>
        </div>
      </Card>

      <Button
        onClick={onBack}
        variant="outline"
        className="w-full bg-slate-800 border-slate-600 text-slate-100 hover:bg-slate-700"
      >
        ← Back to Rankings
      </Button>
    </div>
  )
}
