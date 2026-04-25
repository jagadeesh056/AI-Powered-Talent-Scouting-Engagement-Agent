'use client'

import React, { useRef, useState } from 'react'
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

interface JDUploaderProps {
  onJDParsed: (jd: ParsedJD) => void
  isLoading: boolean
}

export default function JDUploader({ onJDParsed, isLoading }: JDUploaderProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [dragActive, setDragActive] = useState(false)
  const [uploadError, setUploadError] = useState<string | null>(null)
  const [manualInput, setManualInput] = useState('')
  const [localLoading, setLocalLoading] = useState(false)

  const loading = isLoading || localLoading

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()

    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true)
    } else if (e.type === 'dragleave') {
      setDragActive(false)
    }
  }

  const isValidFile = (file: File) => {
    const allowedExtensions = ['.txt', '.pdf', '.docx']
    const fileName = file.name.toLowerCase()

    return allowedExtensions.some((ext) => fileName.endsWith(ext))
  }

  const processFile = async (file: File) => {
    setUploadError(null)

    if (!isValidFile(file)) {
      setUploadError('Please upload only TXT, PDF, or DOCX files')
      return
    }

    try {
      setLocalLoading(true)

      const formData = new FormData()
      formData.append('file', file)

      const response = await fetch('http://localhost:8000/parse-jd', {
        method: 'POST',
        body: formData,
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => null)
        throw new Error(errorData?.detail || 'Failed to parse job description')
      }

      const jd: ParsedJD = await response.json()

      const safeJD: ParsedJD = {
        title: jd.title || 'Untitled Role',
        company: jd.company || 'Unknown Company',
        description: jd.description || '',
        required_skills: Array.isArray(jd.required_skills) ? jd.required_skills : [],
        required_experience_years: jd.required_experience_years || 0,
        location: jd.location || 'Remote',
        salary_range: jd.salary_range || undefined,
        job_type: jd.job_type || 'Full-time',
      }

      onJDParsed(safeJD)
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'An error occurred')
      console.error('Upload error:', err)
    } finally {
      setLocalLoading(false)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0])
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0])
    }
  }

  const handleManualSubmit = async () => {
    if (!manualInput.trim()) {
      setUploadError('Please enter a job description')
      return
    }

    const file = new File([manualInput], 'job-description.txt', {
      type: 'text/plain',
    })

    await processFile(file)
  }

  return (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-white mb-2">
          Upload Job Description
        </h2>
        <p className="text-slate-400">
          Upload a job description file or paste the content below to get started
        </p>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <Card className="bg-slate-800 border-slate-700">
          <div className="p-8">
            <h3 className="text-lg font-semibold text-white mb-4">
              Upload File
            </h3>

            <div
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
              className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition ${
                dragActive
                  ? 'border-blue-400 bg-blue-900/20'
                  : 'border-slate-600 hover:border-slate-500'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                onChange={handleChange}
                accept=".txt,.pdf,.docx"
                className="hidden"
                disabled={loading}
              />

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full"
                disabled={loading}
              >
                <div className="text-3xl mb-2">📄</div>

                <p className="text-slate-300 font-medium">
                  {loading ? 'Processing...' : 'Drag and drop your file here'}
                </p>

                <p className="text-slate-400 text-sm mt-1">
                  or click to select
                </p>

                <p className="text-slate-500 text-xs mt-2">
                  Supported: TXT, PDF, DOCX
                </p>
              </button>
            </div>
          </div>
        </Card>

        <Card className="bg-slate-800 border-slate-700">
          <div className="p-8">
            <h3 className="text-lg font-semibold text-white mb-4">
              Paste Content
            </h3>

            <textarea
              value={manualInput}
              onChange={(e) => setManualInput(e.target.value)}
              placeholder="Paste the job description here..."
              className="w-full h-48 bg-slate-900 border border-slate-700 rounded-lg p-4 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-blue-500"
              disabled={loading}
            />

            <Button
              onClick={handleManualSubmit}
              disabled={loading || !manualInput.trim()}
              className="w-full mt-4 bg-blue-600 hover:bg-blue-700 text-white"
            >
              {loading ? (
                <>
                  <Spinner className="mr-2" />
                  Processing...
                </>
              ) : (
                'Parse Job Description'
              )}
            </Button>
          </div>
        </Card>
      </div>

      {uploadError && (
        <div className="p-4 bg-red-900/20 border border-red-800 rounded-lg text-red-200">
          {uploadError}
        </div>
      )}
    </div>
  )
}