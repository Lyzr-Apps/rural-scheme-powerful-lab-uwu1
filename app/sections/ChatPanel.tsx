'use client'

import React, { useState, useRef, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { RiCloseLine, RiSendPlaneFill, RiChat3Line } from 'react-icons/ri'
import { TbLoader2 } from 'react-icons/tb'
import { callAIAgent, extractText } from '@/lib/aiAgent'
import parseLLMJson from '@/lib/jsonParser'

const AGENT_ID = '69a290fbc36765d79726f191'

interface ChatMessage {
  role: 'user' | 'assistant'
  text: string
}

interface ChatPanelProps {
  isOpen: boolean
  onToggle: () => void
  schemeContext: string
  sessionId: string
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-1.5">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### ')) return <h4 key={i} className="font-semibold text-sm mt-2 mb-0.5">{line.slice(4)}</h4>
        if (line.startsWith('## ')) return <h3 key={i} className="font-semibold text-sm mt-2 mb-0.5">{line.slice(3)}</h3>
        if (line.startsWith('# ')) return <h2 key={i} className="font-bold text-base mt-3 mb-1">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* ')) return <li key={i} className="ml-4 list-disc text-sm">{formatInline(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line)) return <li key={i} className="ml-4 list-decimal text-sm">{formatInline(line.replace(/^\d+\.\s/, ''))}</li>
        if (!line.trim()) return <div key={i} className="h-0.5" />
        return <p key={i} className="text-sm">{formatInline(line)}</p>
      })}
    </div>
  )
}

function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) =>
    i % 2 === 1 ? <strong key={i} className="font-semibold">{part}</strong> : part
  )
}

export default function ChatPanel({ isOpen, onToggle, schemeContext, sessionId }: ChatPanelProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState('')
  const [sending, setSending] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages])

  const handleSend = async () => {
    const question = input.trim()
    if (!question || sending) return

    setInput('')
    setMessages(prev => [...prev, { role: 'user', text: question }])
    setSending(true)

    try {
      const contextPrefix = schemeContext ? `Regarding the scheme "${schemeContext}": ` : ''
      const message = `${contextPrefix}${question}. Provide a clear, helpful answer.`
      const result = await callAIAgent(message, AGENT_ID, { session_id: sessionId })

      let answerText = ''
      if (result?.success) {
        const responseText = result.response?.result?.response
          || result.response?.result?.text
          || result.response?.message
          || (result.response ? extractText(result.response) : '')

        if (typeof responseText === 'string') {
          const parsed = parseLLMJson(responseText)
          if (parsed && typeof parsed === 'object' && !parsed?.error) {
            answerText = parsed?.answer || parsed?.response || parsed?.text || parsed?.summary || responseText
          } else {
            answerText = responseText
          }
        } else if (typeof responseText === 'object' && responseText !== null) {
          answerText = (responseText as any)?.answer || (responseText as any)?.response || JSON.stringify(responseText)
        }
      } else {
        answerText = result?.error || 'Sorry, I could not get an answer. Please try again.'
      }

      setMessages(prev => [...prev, { role: 'assistant', text: answerText || 'No response received.' }])
    } catch {
      setMessages(prev => [...prev, { role: 'assistant', text: 'An error occurred. Please try again.' }])
    } finally {
      setSending(false)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  if (!isOpen) {
    return (
      <div className="fixed bottom-6 right-6 z-50">
        <Button onClick={onToggle} size="lg" className="h-14 w-14 rounded-full p-0 shadow-xl shadow-primary/25 transition-all duration-300 hover:scale-105 hover:shadow-2xl hover:shadow-primary/30">
          <RiChat3Line className="h-6 w-6" />
        </Button>
      </div>
    )
  }

  return (
    <div className="fixed bottom-6 right-6 z-50 w-[360px] max-w-[calc(100vw-2rem)]">
      <Card className="border border-border/50 bg-card/95 backdrop-blur-[16px] shadow-2xl shadow-primary/10">
        {/* Header */}
        <CardHeader className="flex flex-row items-center justify-between space-y-0 px-4 py-3">
          <div className="space-y-0.5">
            <CardTitle className="text-sm font-semibold">Ask a Question</CardTitle>
            {schemeContext && (
              <Badge variant="secondary" className="text-[10px] font-normal">
                About: {schemeContext.length > 30 ? schemeContext.slice(0, 30) + '...' : schemeContext}
              </Badge>
            )}
          </div>
          <Button variant="ghost" size="sm" onClick={onToggle} className="h-8 w-8 p-0">
            <RiCloseLine className="h-5 w-5" />
          </Button>
        </CardHeader>
        <Separator />

        {/* Messages */}
        <div ref={scrollRef} className="h-72 overflow-y-auto px-4 py-3 space-y-3">
          {messages.length === 0 && (
            <div className="flex h-full items-center justify-center">
              <p className="text-center text-xs text-muted-foreground">
                Ask any question about {schemeContext ? `"${schemeContext}"` : 'government schemes'}
              </p>
            </div>
          )}
          {messages.map((msg, idx) => (
            <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[85%] rounded-xl px-3 py-2 text-sm ${msg.role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-secondary text-secondary-foreground'}`}>
                {msg.role === 'assistant' ? renderMarkdown(msg.text) : msg.text}
              </div>
            </div>
          ))}
          {sending && (
            <div className="flex justify-start">
              <div className="flex items-center gap-2 rounded-xl bg-secondary px-3 py-2 text-sm text-muted-foreground">
                <TbLoader2 className="h-3.5 w-3.5 animate-spin" />
                Thinking...
              </div>
            </div>
          )}
        </div>

        <Separator />
        {/* Input */}
        <div className="flex items-center gap-2 px-3 py-3">
          <Input
            placeholder="Type your question..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={sending}
            className="flex-1 bg-background text-sm"
          />
          <Button size="sm" onClick={handleSend} disabled={!input.trim() || sending} className="h-9 w-9 p-0">
            <RiSendPlaneFill className="h-4 w-4" />
          </Button>
        </div>
      </Card>
    </div>
  )
}
