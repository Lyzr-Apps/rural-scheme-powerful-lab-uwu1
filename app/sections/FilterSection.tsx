'use client'

import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { RiSearchLine } from 'react-icons/ri'
import { HiOutlineSparkles } from 'react-icons/hi2'
import { TbLoader2 } from 'react-icons/tb'

interface FilterSectionProps {
  filters: { age: string; gender: string; state: string; categories: string[] }
  onFiltersChange: (filters: { age: string; gender: string; state: string; categories: string[] }) => void
  onFindSchemes: () => void
  loading: boolean
  error: string | null
}

const INDIAN_STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh',
  'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand',
  'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur',
  'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab',
  'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura',
  'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
  'Delhi', 'Jammu & Kashmir', 'Ladakh', 'Puducherry', 'Chandigarh',
  'Andaman & Nicobar Islands', 'Dadra & Nagar Haveli and Daman & Diu', 'Lakshadweep'
]

const CATEGORIES = [
  'Agriculture', 'Education', 'Health', 'Housing',
  'Women & Child', 'Pension', 'Employment', 'SC/ST/OBC'
]

export default function FilterSection({ filters, onFiltersChange, onFindSchemes, loading, error }: FilterSectionProps) {
  const toggleCategory = (cat: string) => {
    const updated = filters.categories.includes(cat)
      ? filters.categories.filter(c => c !== cat)
      : [...filters.categories, cat]
    onFiltersChange({ ...filters, categories: updated })
  }

  const canSubmit = filters.age && filters.gender && filters.state && filters.categories.length > 0

  return (
    <div className="mx-auto max-w-3xl space-y-8 px-4 py-10 md:px-6">
      {/* Welcome Banner */}
      <div className="text-center space-y-3">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10">
          <HiOutlineSparkles className="h-7 w-7 text-primary" />
        </div>
        <h2 className="text-2xl font-semibold tracking-tight text-foreground md:text-3xl" style={{ letterSpacing: '-0.01em' }}>
          Discover Government Schemes
        </h2>
        <p className="mx-auto max-w-lg text-sm text-muted-foreground" style={{ lineHeight: '1.55' }}>
          Tell us about yourself and we will find central and state government schemes you are eligible for. Our AI searches thousands of schemes to find the best matches.
        </p>
      </div>

      {/* Filter Form */}
      <Card className="border border-border/50 bg-card/75 backdrop-blur-[16px] shadow-lg shadow-primary/5">
        <CardContent className="space-y-6 p-6 md:p-8">
          {/* Age & Gender Row */}
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="age" className="text-sm font-medium">Age</Label>
              <Input
                id="age"
                type="number"
                placeholder="Enter your age"
                min={0}
                max={120}
                value={filters.age}
                onChange={(e) => onFiltersChange({ ...filters, age: e.target.value })}
                className="bg-background"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-sm font-medium">Gender</Label>
              <RadioGroup
                value={filters.gender}
                onValueChange={(val) => onFiltersChange({ ...filters, gender: val })}
                className="flex gap-4 pt-1"
              >
                {['Male', 'Female', 'Other'].map(g => (
                  <div key={g} className="flex items-center gap-1.5">
                    <RadioGroupItem value={g} id={`gender-${g}`} />
                    <Label htmlFor={`gender-${g}`} className="cursor-pointer text-sm font-normal">{g}</Label>
                  </div>
                ))}
              </RadioGroup>
            </div>
          </div>

          {/* State */}
          <div className="space-y-2">
            <Label className="text-sm font-medium">State / Union Territory</Label>
            <Select
              value={filters.state}
              onValueChange={(val) => onFiltersChange({ ...filters, state: val })}
            >
              <SelectTrigger className="bg-background">
                <SelectValue placeholder="Select your state" />
              </SelectTrigger>
              <SelectContent>
                {INDIAN_STATES.map(s => (
                  <SelectItem key={s} value={s}>{s}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Categories */}
          <div className="space-y-3">
            <Label className="text-sm font-medium">Categories of Interest</Label>
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map(cat => {
                const isActive = filters.categories.includes(cat)
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => toggleCategory(cat)}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm font-medium transition-all duration-200 ${isActive ? 'border-primary bg-primary text-primary-foreground shadow-sm shadow-primary/20' : 'border-border bg-background text-muted-foreground hover:border-primary/40 hover:text-foreground'}`}
                  >
                    {cat}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
              {error}
            </div>
          )}

          {/* Submit */}
          <Button
            size="lg"
            disabled={!canSubmit || loading}
            onClick={onFindSchemes}
            className="w-full text-base font-semibold shadow-md shadow-primary/20 transition-all duration-300 hover:shadow-lg hover:shadow-primary/30"
          >
            {loading ? (
              <>
                <TbLoader2 className="mr-2 h-5 w-5 animate-spin" />
                Searching schemes...
              </>
            ) : (
              <>
                <RiSearchLine className="mr-2 h-5 w-5" />
                Find Schemes
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {/* Loading Skeleton */}
      {loading && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {[1, 2, 3, 4].map(i => (
            <Card key={i} className="border border-border/50 bg-card/75 backdrop-blur-[16px]">
              <CardContent className="space-y-3 p-5">
                <Skeleton className="h-5 w-3/4" />
                <Skeleton className="h-3 w-1/2" />
                <Skeleton className="h-12 w-full" />
                <div className="flex gap-2">
                  <Skeleton className="h-5 w-16 rounded-full" />
                  <Skeleton className="h-5 w-20 rounded-full" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
