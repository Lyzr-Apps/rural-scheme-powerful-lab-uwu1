'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { RiArrowLeftLine, RiArrowRightSLine, RiGovernmentLine } from 'react-icons/ri'
import { HiOutlineDocumentText } from 'react-icons/hi2'
import { TbUsers } from 'react-icons/tb'

interface SchemeResultsSectionProps {
  schemes: any[]
  onSelectScheme: (schemeName: string) => void
  onBackToFilters: () => void
  loading: boolean
  filtersUsed: { age: string; gender: string; state: string; categories: string[] }
}

export default function SchemeResultsSection({ schemes, onSelectScheme, onBackToFilters, loading, filtersUsed }: SchemeResultsSectionProps) {
  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-8 md:px-6">
      {/* Back + Summary */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" onClick={onBackToFilters} className="gap-1.5 text-muted-foreground hover:text-foreground">
            <RiArrowLeftLine className="h-4 w-4" />
            Back
          </Button>
          <Separator orientation="vertical" className="h-5" />
          <p className="text-sm text-muted-foreground">
            <span className="font-semibold text-foreground">{schemes.length}</span> scheme{schemes.length !== 1 ? 's' : ''} found
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {filtersUsed.age && <Badge variant="secondary" className="text-xs">Age: {filtersUsed.age}</Badge>}
          {filtersUsed.gender && <Badge variant="secondary" className="text-xs">{filtersUsed.gender}</Badge>}
          {filtersUsed.state && <Badge variant="secondary" className="text-xs">{filtersUsed.state}</Badge>}
          {Array.isArray(filtersUsed.categories) && filtersUsed.categories.map(c => (
            <Badge key={c} variant="secondary" className="text-xs">{c}</Badge>
          ))}
        </div>
      </div>

      {/* Schemes Grid */}
      {schemes.length === 0 && !loading ? (
        <Card className="border border-border/50 bg-card/75 backdrop-blur-[16px]">
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <HiOutlineDocumentText className="mb-4 h-12 w-12 text-muted-foreground/50" />
            <h3 className="text-lg font-semibold text-foreground">No Schemes Found</h3>
            <p className="mt-2 max-w-sm text-sm text-muted-foreground">
              Try adjusting your filters or selecting different categories to discover relevant schemes.
            </p>
            <Button variant="outline" className="mt-6" onClick={onBackToFilters}>
              Modify Filters
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {schemes.map((scheme, idx) => {
            const name = scheme?.name || scheme?.scheme_name || scheme?.title || `Scheme ${idx + 1}`
            const ministry = scheme?.ministry || scheme?.department || scheme?.ministry_department || ''
            const benefit = scheme?.benefit_summary || scheme?.benefits || scheme?.description || scheme?.summary || ''
            const benefitText = typeof benefit === 'string' ? benefit : Array.isArray(benefit) ? benefit.join(', ') : ''
            const ageRange = scheme?.age_range || scheme?.eligibility_age || ''
            const gender = scheme?.gender || scheme?.target_gender || ''
            const category = scheme?.category || ''

            return (
              <Card
                key={`${name}-${idx}`}
                className="group cursor-pointer border border-border/50 bg-card/75 backdrop-blur-[16px] shadow-sm transition-all duration-300 hover:border-primary/30 hover:shadow-lg hover:shadow-primary/10"
                onClick={() => onSelectScheme(name)}
              >
                <CardContent className="p-5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 space-y-2">
                      <h3 className="text-base font-semibold leading-tight text-foreground group-hover:text-primary transition-colors duration-200">
                        {name}
                      </h3>
                      {ministry && (
                        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                          <RiGovernmentLine className="h-3.5 w-3.5" />
                          <span>{typeof ministry === 'string' ? ministry : ''}</span>
                        </div>
                      )}
                    </div>
                    <RiArrowRightSLine className="mt-1 h-5 w-5 flex-shrink-0 text-muted-foreground/50 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-primary" />
                  </div>
                  {benefitText && (
                    <p className="mt-3 line-clamp-2 text-sm text-muted-foreground" style={{ lineHeight: '1.55' }}>
                      {benefitText.length > 160 ? benefitText.slice(0, 160) + '...' : benefitText}
                    </p>
                  )}
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {ageRange && <Badge variant="outline" className="text-xs font-normal"><TbUsers className="mr-1 h-3 w-3" />{ageRange}</Badge>}
                    {gender && <Badge variant="outline" className="text-xs font-normal">{gender}</Badge>}
                    {category && <Badge variant="outline" className="text-xs font-normal">{category}</Badge>}
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
