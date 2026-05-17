import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import '@/styles/globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'BizAnalyzer — AI Business Intelligence',
  description: 'Drop in your company URL and get an AI-powered audit: conversion issues, AI opportunities, workflow inefficiencies, redesign concepts, and automation ideas.',
  keywords: ['business analysis', 'AI audit', 'conversion optimization', 'workflow automation'],
  openGraph: {
    title: 'BizAnalyzer — AI Business Intelligence',
    description: 'AI-powered business audit in 60 seconds',
    type: 'website',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}>
        {children}
      </body>
    </html>
  )
}
