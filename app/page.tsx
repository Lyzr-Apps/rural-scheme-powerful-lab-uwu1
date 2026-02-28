'use client'

import React, { useState, useEffect } from 'react'
import { callAIAgent, extractText } from '@/lib/aiAgent'
import parseLLMJson from '@/lib/jsonParser'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { RiGovernmentLine } from 'react-icons/ri'
import HeaderSection from './sections/HeaderSection'
import FilterSection from './sections/FilterSection'
import SchemeResultsSection from './sections/SchemeResultsSection'
import SchemeDetailSection from './sections/SchemeDetailSection'
import ChatPanel from './sections/ChatPanel'

const AGENT_ID = '69a290fbc36765d79726f191'

// --- ErrorBoundary ---
class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button onClick={() => this.setState({ hasError: false, error: '' })} className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm">
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// --- Response Parser ---
function parseAgentResponse(result: any) {
  if (!result?.success) return null
  const responseText = result.response?.result?.response
    || result.response?.result?.text
    || result.response?.message
    || (result.response ? extractText(result.response) : '')
  if (!responseText) return null
  try {
    if (typeof responseText === 'object') return responseText
    const parsed = parseLLMJson(responseText)
    return parsed
  } catch {
    return null
  }
}

// --- Sample Data ---
const SAMPLE_SCHEMES = [
  {
    name: 'Pradhan Mantri Kisan Samman Nidhi (PM-KISAN)',
    ministry: 'Ministry of Agriculture & Farmers Welfare',
    benefit_summary: 'Income support of Rs. 6,000 per year in three equal installments to all land holding farmer families.',
    age_range: '18-60',
    gender: 'All',
    category: 'Agriculture',
    description: 'PM-KISAN provides direct income support to farmer families across the country. Rs. 6,000 per year is transferred in 3 installments of Rs. 2,000 each.',
    eligibility: ['Must be a small or marginal farmer', 'Must have cultivable land holdings', 'Must have valid Aadhaar card', 'Must have active bank account linked with Aadhaar'],
    benefits: ['Rs. 6,000 per year direct benefit transfer', 'Three installments of Rs. 2,000 each', 'Covers all farmer families irrespective of land holdings', 'No intermediaries - direct to bank account'],
    documents_required: ['Aadhaar Card', 'Land ownership records', 'Bank account passbook', 'Mobile number linked with Aadhaar'],
    application_process: ['Visit the official PM-KISAN portal or your nearest CSC center', 'Register with your Aadhaar number and land details', 'Submit required documents for verification', 'Once verified, benefits are credited to your bank account'],
    official_links: 'https://pmkisan.gov.in',
    helpline: '155261 / 011-24300606'
  },
  {
    name: 'Ayushman Bharat - Pradhan Mantri Jan Arogya Yojana (AB-PMJAY)',
    ministry: 'Ministry of Health and Family Welfare',
    benefit_summary: 'Health insurance coverage of Rs. 5 lakh per family per year for secondary and tertiary care hospitalization.',
    age_range: 'All ages',
    gender: 'All',
    category: 'Health',
    description: 'The largest government-funded health assurance scheme in the world, covering over 10 crore poor and vulnerable families.',
    eligibility: ['Family must be listed in SECC 2011 database', 'Applicable to deprived rural families and identified urban worker categories', 'No restriction on family size, age, or gender'],
    benefits: ['Rs. 5 lakh health coverage per family per year', 'Covers 1,929 procedures including surgery and day care', 'Free treatment at empanelled hospitals', 'No cap on family size'],
    documents_required: ['Aadhaar Card or Ration Card', 'SECC database verification', 'Ayushman Card (generated at empanelled hospitals)'],
    application_process: ['Check eligibility on mera.pmjay.gov.in', 'Visit nearest empanelled hospital or CSC', 'Get Ayushman Card generated with Aadhaar e-KYC', 'Avail cashless treatment at any empanelled hospital'],
    official_links: 'https://pmjay.gov.in',
    helpline: '14555'
  },
  {
    name: 'Sukanya Samriddhi Yojana',
    ministry: 'Ministry of Finance',
    benefit_summary: 'Savings scheme for girl children with attractive interest rate and tax benefits under Section 80C.',
    age_range: '0-10',
    gender: 'Female',
    category: 'Women & Child',
    description: 'A small savings scheme for the girl child to ensure her financial security for education and marriage expenses.',
    eligibility: ['Girl child must be below 10 years of age at the time of opening the account', 'Only two accounts per family (one per girl child)', 'Account can be opened by guardian in the name of girl child'],
    benefits: ['Current interest rate of 8.2% per annum', 'Tax deduction under Section 80C up to Rs. 1.5 lakh', 'Maturity amount is fully tax-free', 'Partial withdrawal allowed after girl turns 18'],
    documents_required: ['Birth certificate of girl child', 'Identity proof of guardian (Aadhaar/PAN)', 'Address proof', 'Passport size photos'],
    application_process: ['Visit nearest post office or authorized bank', 'Fill the account opening form', 'Submit required documents and initial deposit (min Rs. 250)', 'Account will be opened and passbook issued'],
    official_links: 'https://www.nsiindia.gov.in',
    helpline: '1800-266-6868'
  }
]

export default function Page() {
  const [currentView, setCurrentView] = useState<'home' | 'results' | 'detail'>('home')
  const [filters, setFilters] = useState({ age: '', gender: '', state: '', categories: [] as string[] })
  const [schemes, setSchemes] = useState<any[]>([])
  const [selectedScheme, setSelectedScheme] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [chatOpen, setChatOpen] = useState(false)
  const [chatSchemeContext, setChatSchemeContext] = useState<string>('')
  const [sampleMode, setSampleMode] = useState(false)
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)
  const [sessionId, setSessionId] = useState('')

  useEffect(() => {
    setSessionId(`session_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`)
  }, [])

  // Sample mode toggling
  useEffect(() => {
    if (sampleMode) {
      setFilters({ age: '28', gender: 'Female', state: 'Maharashtra', categories: ['Agriculture', 'Health', 'Women & Child'] })
      setSchemes(SAMPLE_SCHEMES)
      setCurrentView('results')
      setError(null)
    } else {
      setFilters({ age: '', gender: '', state: '', categories: [] })
      setSchemes([])
      setSelectedScheme(null)
      setCurrentView('home')
      setError(null)
    }
  }, [sampleMode])

  // Find schemes handler
  const handleFindSchemes = async () => {
    setLoading(true)
    setError(null)
    setActiveAgentId(AGENT_ID)
    const message = `Find Indian government schemes for: Age: ${filters.age}, Gender: ${filters.gender}, State: ${filters.state}, Categories: ${filters.categories.join(', ')}. Return results as a JSON object with a "schemes" array. Each scheme object should have: name, ministry, benefit_summary, age_range, gender, category.`
    try {
      const result = await callAIAgent(message, AGENT_ID, { session_id: sessionId })
      if (result?.success) {
        const parsed = parseAgentResponse(result)
        if (parsed) {
          const schemeList = parsed?.schemes || parsed?.results || parsed?.data
          if (Array.isArray(schemeList) && schemeList.length > 0) {
            setSchemes(schemeList)
            setCurrentView('results')
          } else {
            const responseText = result.response?.result?.response || result.response?.result?.text || ''
            if (typeof responseText === 'string' && responseText.length > 50) {
              setSchemes([{ name: 'Search Results', description: responseText }])
              setCurrentView('results')
            } else {
              setError('No schemes found matching your criteria. Try different filters.')
            }
          }
        } else {
          const rawText = result.response?.result?.response || result.response?.result?.text || (result.response ? extractText(result.response) : '')
          if (typeof rawText === 'string' && rawText.length > 50) {
            setSchemes([{ name: 'Search Results', description: rawText }])
            setCurrentView('results')
          } else {
            setError('Could not parse scheme results. Please try again.')
          }
        }
      } else {
        setError(result?.error || 'Failed to fetch schemes. Please try again.')
      }
    } catch {
      setError('Network error. Please check your connection and try again.')
    } finally {
      setLoading(false)
      setActiveAgentId(null)
    }
  }

  // View scheme detail handler
  const handleViewScheme = async (schemeName: string) => {
    if (sampleMode) {
      const found = SAMPLE_SCHEMES.find(s => s.name === schemeName)
      if (found) {
        setSelectedScheme(found)
        setChatSchemeContext(schemeName)
        setCurrentView('detail')
        return
      }
    }

    const existingScheme = schemes.find(s => (s?.name || s?.scheme_name || s?.title) === schemeName)
    if (existingScheme && (existingScheme.eligibility || existingScheme.benefits || existingScheme.documents_required)) {
      setSelectedScheme(existingScheme)
      setChatSchemeContext(schemeName)
      setCurrentView('detail')
      return
    }

    setLoading(true)
    setActiveAgentId(AGENT_ID)
    const message = `Give detailed information about the Indian government scheme "${schemeName}". Return as a JSON object with a "scheme" key containing: name, ministry, description, eligibility (array), benefits (array), documents_required (array), application_process (array of steps), important_dates, official_links, helpline, category.`
    try {
      const result = await callAIAgent(message, AGENT_ID, { session_id: sessionId })
      if (result?.success) {
        const parsed = parseAgentResponse(result)
        if (parsed) {
          const schemeData = parsed?.scheme || parsed?.detail || parsed
          setSelectedScheme(schemeData)
          setChatSchemeContext(schemeName)
          setCurrentView('detail')
        } else {
          const rawText = result.response?.result?.response || result.response?.result?.text || (result.response ? extractText(result.response) : '')
          setSelectedScheme({ name: schemeName, description: rawText || 'Details loaded.' })
          setChatSchemeContext(schemeName)
          setCurrentView('detail')
        }
      } else {
        setSelectedScheme({ name: schemeName, description: 'Could not load details. Try asking in the chat panel.' })
        setChatSchemeContext(schemeName)
        setCurrentView('detail')
      }
    } catch {
      setSelectedScheme({ name: schemeName, description: 'Network error loading details.' })
      setChatSchemeContext(schemeName)
      setCurrentView('detail')
    } finally {
      setLoading(false)
      setActiveAgentId(null)
    }
  }

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-background text-foreground" style={{ backgroundImage: 'linear-gradient(135deg, hsl(120 25% 96%) 0%, hsl(140 30% 94%) 35%, hsl(160 25% 95%) 70%, hsl(100 20% 96%) 100%)' }}>
        <HeaderSection sampleMode={sampleMode} onSampleModeChange={setSampleMode} />

        {currentView === 'home' && (
          <FilterSection
            filters={filters}
            onFiltersChange={setFilters}
            onFindSchemes={handleFindSchemes}
            loading={loading}
            error={error}
          />
        )}

        {currentView === 'results' && (
          <SchemeResultsSection
            schemes={schemes}
            onSelectScheme={handleViewScheme}
            onBackToFilters={() => { setCurrentView('home'); setError(null) }}
            loading={loading}
            filtersUsed={filters}
          />
        )}

        {currentView === 'detail' && (
          <SchemeDetailSection
            scheme={selectedScheme}
            schemeName={chatSchemeContext}
            onBack={() => setCurrentView('results')}
            onAskQuestion={() => setChatOpen(true)}
            loading={loading}
          />
        )}

        <ChatPanel
          isOpen={chatOpen}
          onToggle={() => setChatOpen(prev => !prev)}
          schemeContext={chatSchemeContext}
          sessionId={sessionId}
        />

        {/* Agent Status */}
        <div className="fixed bottom-6 left-6 z-40">
          <Card className="border border-border/50 bg-card/90 backdrop-blur-[16px] shadow-lg">
            <CardContent className="flex items-center gap-3 px-4 py-2.5">
              <div className={`h-2.5 w-2.5 rounded-full ${activeAgentId ? 'bg-green-500 animate-pulse' : 'bg-muted-foreground/30'}`} />
              <div className="flex items-center gap-2">
                <RiGovernmentLine className="h-3.5 w-3.5 text-muted-foreground" />
                <span className="text-xs text-muted-foreground">Scheme Discovery Agent</span>
              </div>
              {activeAgentId && <Badge variant="secondary" className="text-[10px]">Active</Badge>}
            </CardContent>
          </Card>
        </div>
      </div>
    </ErrorBoundary>
  )
}
