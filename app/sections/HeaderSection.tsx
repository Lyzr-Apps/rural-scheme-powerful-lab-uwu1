'use client'

import { RiGovernmentLine } from 'react-icons/ri'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'

interface HeaderSectionProps {
  sampleMode: boolean
  onSampleModeChange: (val: boolean) => void
}

export default function HeaderSection({ sampleMode, onSampleModeChange }: HeaderSectionProps) {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-card/75 backdrop-blur-[16px]">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 md:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-md shadow-primary/20">
            <RiGovernmentLine className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-lg font-semibold tracking-tight text-foreground" style={{ letterSpacing: '-0.01em' }}>
              Jan Seva
            </h1>
            <p className="text-xs text-muted-foreground" style={{ lineHeight: '1.55' }}>
              Find government schemes meant for you
            </p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <Badge variant="outline" className="hidden text-xs font-medium text-muted-foreground sm:inline-flex">
            Powered by AI
          </Badge>
          <div className="flex items-center gap-2">
            <Switch id="sample-toggle" checked={sampleMode} onCheckedChange={onSampleModeChange} />
            <Label htmlFor="sample-toggle" className="cursor-pointer text-xs text-muted-foreground">
              Sample Data
            </Label>
          </div>
        </div>
      </div>
    </header>
  )
}
