'use client'

import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { Skeleton } from '@/components/ui/skeleton'
import { RiArrowLeftLine, RiQuestionLine, RiExternalLinkLine, RiPhoneLine, RiCalendarLine, RiCheckboxCircleLine } from 'react-icons/ri'
import { HiOutlineClipboardDocumentList, HiOutlineListBullet } from 'react-icons/hi2'
import { TbFileDescription, TbStairsUp } from 'react-icons/tb'

interface SchemeDetailSectionProps {
  scheme: any
  schemeName: string
  onBack: () => void
  onAskQuestion: () => void
  loading: boolean
}

function renderList(items: any): React.ReactNode {
  if (!items) return <p className="text-sm text-muted-foreground">Not available</p>
  if (typeof items === 'string') {
    return (
      <ul className="space-y-2">
        {items.split('\n').filter(Boolean).map((line: string, i: number) => (
          <li key={i} className="flex items-start gap-2 text-sm text-foreground">
            <RiCheckboxCircleLine className="mt-0.5 h-4 w-4 flex-shrink-0 text-primary" />
            <span style={{ lineHeight: '1.55' }}>{line.replace(/^[-*\d.]+\s*/, '')}</span>
          </li>
        ))}
      </ul>
    )
  }
  if (Array.isArray(items)) {
    return (
      <ul className="space-y-2">
        {items.map((item: any, i: number) => (
          <li key={i} className="flex items-start gap-2 text-sm text-foreground">
            <RiCheckboxCircleLine className="mt-0.5 h-4 w-4 flex-shrink-0 text-primary" />
            <span style={{ lineHeight: '1.55' }}>{typeof item === 'string' ? item : item?.text || item?.name || JSON.stringify(item)}</span>
          </li>
        ))}
      </ul>
    )
  }
  return <p className="text-sm text-muted-foreground">{JSON.stringify(items)}</p>
}

function renderNumberedSteps(items: any): React.ReactNode {
  if (!items) return <p className="text-sm text-muted-foreground">Not available</p>
  const steps = typeof items === 'string' ? items.split('\n').filter(Boolean) : Array.isArray(items) ? items : []
  if (!Array.isArray(steps) || steps.length === 0) return <p className="text-sm text-muted-foreground">{typeof items === 'string' ? items : JSON.stringify(items)}</p>
  return (
    <ol className="space-y-3">
      {steps.map((step: any, i: number) => {
        const text = typeof step === 'string' ? step.replace(/^\d+[.)]\s*/, '') : step?.text || step?.step || JSON.stringify(step)
        return (
          <li key={i} className="flex items-start gap-3 text-sm text-foreground">
            <span className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
              {i + 1}
            </span>
            <span style={{ lineHeight: '1.55' }}>{text}</span>
          </li>
        )
      })}
    </ol>
  )
}

export default function SchemeDetailSection({ scheme, schemeName, onBack, onAskQuestion, loading }: SchemeDetailSectionProps) {
  if (loading) {
    return (
      <div className="mx-auto max-w-3xl space-y-6 px-4 py-8 md:px-6">
        <Skeleton className="h-8 w-48" />
        <Card className="border border-border/50 bg-card/75 backdrop-blur-[16px]">
          <CardContent className="space-y-4 p-6">
            <Skeleton className="h-6 w-2/3" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
            <Skeleton className="h-4 w-4/6" />
            <Skeleton className="h-32 w-full" />
          </CardContent>
        </Card>
      </div>
    )
  }

  const name = scheme?.name || scheme?.scheme_name || scheme?.title || schemeName
  const ministry = scheme?.ministry || scheme?.department || scheme?.ministry_department || ''
  const description = scheme?.description || scheme?.overview || scheme?.about || ''
  const eligibility = scheme?.eligibility || scheme?.eligibility_criteria || scheme?.eligibility_list || ''
  const benefits = scheme?.benefits || scheme?.entitlements || scheme?.benefit_details || ''
  const documents = scheme?.documents_required || scheme?.documents || scheme?.required_documents || ''
  const applicationProcess = scheme?.application_process || scheme?.how_to_apply || scheme?.apply_steps || ''
  const dates = scheme?.important_dates || scheme?.deadlines || scheme?.dates || ''
  const links = scheme?.official_links || scheme?.links || scheme?.website || ''
  const helpline = scheme?.helpline || scheme?.contact || scheme?.helpline_number || ''
  const category = scheme?.category || ''
  const status = scheme?.status || ''

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-8 md:px-6">
      {/* Back button */}
      <Button variant="ghost" size="sm" onClick={onBack} className="gap-1.5 text-muted-foreground hover:text-foreground">
        <RiArrowLeftLine className="h-4 w-4" />
        Back to Results
      </Button>

      {/* Header Card */}
      <Card className="border border-border/50 bg-card/75 backdrop-blur-[16px] shadow-lg shadow-primary/5">
        <CardContent className="p-6 md:p-8">
          <div className="space-y-3">
            <div className="flex flex-wrap gap-2">
              {ministry && <Badge variant="secondary" className="text-xs">{typeof ministry === 'string' ? ministry : ''}</Badge>}
              {category && <Badge variant="outline" className="text-xs">{category}</Badge>}
              {status && <Badge className="text-xs">{status}</Badge>}
            </div>
            <h2 className="text-xl font-semibold tracking-tight text-foreground md:text-2xl" style={{ letterSpacing: '-0.01em' }}>
              {name}
            </h2>
            {description && (
              <p className="text-sm text-muted-foreground" style={{ lineHeight: '1.55' }}>
                {typeof description === 'string' ? description : JSON.stringify(description)}
              </p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Accordion Sections */}
      <Accordion type="multiple" defaultValue={['eligibility', 'benefits', 'documents', 'apply']} className="space-y-3">
        {eligibility && (
          <AccordionItem value="eligibility" className="rounded-xl border border-border/50 bg-card/75 backdrop-blur-[16px] px-5 shadow-sm">
            <AccordionTrigger className="py-4 text-sm font-semibold hover:no-underline">
              <div className="flex items-center gap-2"><TbStairsUp className="h-4 w-4 text-primary" /> Eligibility Criteria</div>
            </AccordionTrigger>
            <AccordionContent className="pb-5">{renderList(eligibility)}</AccordionContent>
          </AccordionItem>
        )}

        {benefits && (
          <AccordionItem value="benefits" className="rounded-xl border border-border/50 bg-card/75 backdrop-blur-[16px] px-5 shadow-sm">
            <AccordionTrigger className="py-4 text-sm font-semibold hover:no-underline">
              <div className="flex items-center gap-2"><HiOutlineListBullet className="h-4 w-4 text-primary" /> Benefits & Entitlements</div>
            </AccordionTrigger>
            <AccordionContent className="pb-5">{renderList(benefits)}</AccordionContent>
          </AccordionItem>
        )}

        {documents && (
          <AccordionItem value="documents" className="rounded-xl border border-border/50 bg-card/75 backdrop-blur-[16px] px-5 shadow-sm">
            <AccordionTrigger className="py-4 text-sm font-semibold hover:no-underline">
              <div className="flex items-center gap-2"><HiOutlineClipboardDocumentList className="h-4 w-4 text-primary" /> Documents Required</div>
            </AccordionTrigger>
            <AccordionContent className="pb-5">{renderList(documents)}</AccordionContent>
          </AccordionItem>
        )}

        {applicationProcess && (
          <AccordionItem value="apply" className="rounded-xl border border-border/50 bg-card/75 backdrop-blur-[16px] px-5 shadow-sm">
            <AccordionTrigger className="py-4 text-sm font-semibold hover:no-underline">
              <div className="flex items-center gap-2"><TbFileDescription className="h-4 w-4 text-primary" /> How to Apply</div>
            </AccordionTrigger>
            <AccordionContent className="pb-5">{renderNumberedSteps(applicationProcess)}</AccordionContent>
          </AccordionItem>
        )}

        {dates && (
          <AccordionItem value="dates" className="rounded-xl border border-border/50 bg-card/75 backdrop-blur-[16px] px-5 shadow-sm">
            <AccordionTrigger className="py-4 text-sm font-semibold hover:no-underline">
              <div className="flex items-center gap-2"><RiCalendarLine className="h-4 w-4 text-primary" /> Important Dates</div>
            </AccordionTrigger>
            <AccordionContent className="pb-5">{renderList(dates)}</AccordionContent>
          </AccordionItem>
        )}

        {(links || helpline) && (
          <AccordionItem value="links" className="rounded-xl border border-border/50 bg-card/75 backdrop-blur-[16px] px-5 shadow-sm">
            <AccordionTrigger className="py-4 text-sm font-semibold hover:no-underline">
              <div className="flex items-center gap-2"><RiExternalLinkLine className="h-4 w-4 text-primary" /> Official Links & Helpline</div>
            </AccordionTrigger>
            <AccordionContent className="pb-5 space-y-3">
              {links && (
                <div className="space-y-2">
                  {typeof links === 'string' ? (
                    <a href={links} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-sm text-primary underline decoration-primary/30 hover:decoration-primary">
                      <RiExternalLinkLine className="h-3.5 w-3.5" /> {links}
                    </a>
                  ) : Array.isArray(links) ? links.map((link: any, i: number) => {
                    const url = typeof link === 'string' ? link : link?.url || link?.link || ''
                    const label = typeof link === 'string' ? link : link?.label || link?.name || url
                    return url ? (
                      <a key={i} href={url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-sm text-primary underline decoration-primary/30 hover:decoration-primary">
                        <RiExternalLinkLine className="h-3.5 w-3.5" /> {label}
                      </a>
                    ) : null
                  }) : <p className="text-sm text-muted-foreground">{JSON.stringify(links)}</p>}
                </div>
              )}
              {helpline && (
                <div className="flex items-center gap-2 text-sm text-foreground">
                  <RiPhoneLine className="h-4 w-4 text-primary" />
                  <span>{typeof helpline === 'string' ? helpline : JSON.stringify(helpline)}</span>
                </div>
              )}
            </AccordionContent>
          </AccordionItem>
        )}
      </Accordion>

      {/* Ask a Question Floating Button */}
      <div className="fixed bottom-24 right-6 z-40">
        <Button onClick={onAskQuestion} className="rounded-full px-5 py-3 shadow-lg shadow-primary/20 transition-all duration-300 hover:shadow-xl hover:shadow-primary/30">
          <RiQuestionLine className="mr-2 h-4 w-4" />
          Ask a Question
        </Button>
      </div>
    </div>
  )
}
