import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'GlucoLink - ICU Monitoring Dashboard',
  description: 'AI-Powered Continuous Glucose + Lactate Monitoring for ICU Patients',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}

