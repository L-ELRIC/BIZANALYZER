import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'
import type { SeverityLevel } from '@/types'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function severityColor(severity: SeverityLevel): string {
  const map = {
    critical: 'bg-red-100 text-red-800 border-red-200',
    high: 'bg-orange-100 text-orange-800 border-orange-200',
    medium: 'bg-yellow-100 text-yellow-800 border-yellow-200',
    low: 'bg-blue-100 text-blue-800 border-blue-200',
  }
  return map[severity] || map.low
}

export function severityDot(severity: SeverityLevel): string {
  const map = {
    critical: 'bg-red-500',
    high: 'bg-orange-500',
    medium: 'bg-yellow-500',
    low: 'bg-blue-400',
  }
  return map[severity] || 'bg-gray-400'
}

export function effortBadge(effort: string): string {
  const map: Record<string, string> = {
    'quick-win': 'bg-green-100 text-green-800',
    medium: 'bg-yellow-100 text-yellow-800',
    complex: 'bg-purple-100 text-purple-800',
  }
  return map[effort] || 'bg-gray-100 text-gray-800'
}

export function difficultyColor(difficulty: string): string {
  const map: Record<string, string> = {
    easy: 'text-green-600',
    medium: 'text-yellow-600',
    hard: 'text-red-600',
  }
  return map[difficulty] || 'text-gray-600'
}

export function scoreColor(score: number): string {
  if (score >= 70) return 'text-green-500'
  if (score >= 40) return 'text-yellow-500'
  return 'text-red-500'
}

export function scoreLabel(score: number): string {
  if (score >= 80) return 'Excellent'
  if (score >= 60) return 'Good'
  if (score >= 40) return 'Needs Work'
  if (score >= 20) return 'Poor'
  return 'Critical'
}

export function timeAgo(date: string): string {
  const d = new Date(date)
  const now = new Date()
  const diff = now.getTime() - d.getTime()
  const mins = Math.floor(diff / 60000)
  const hours = Math.floor(diff / 3600000)
  const days = Math.floor(diff / 86400000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  if (hours < 24) return `${hours}h ago`
  return `${days}d ago`
}

export function isValidUrl(url: string): boolean {
  try {
    new URL(url.startsWith('http') ? url : 'https://' + url)
    return true
  } catch { return false }
}

export function normalizeUrl(url: string): string {
  if (!url.startsWith('http')) return 'https://' + url
  return url
}
