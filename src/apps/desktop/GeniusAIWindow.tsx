import { useEffect, useRef, useState, type ReactNode } from 'react'
import { ArrowUp, CodeXml, Copy, Maximize2, Menu, Minimize2, MoreHorizontal, Sparkles, ThumbsDown, ThumbsUp, X } from 'lucide-react'
import { useLocation } from 'react-router-dom'
import { GeniusAIContext } from './GeniusAIContext'
import './GeniusAIWindow.css'

const PAYMENT_METHODS = [
  { name: 'Credit Card', value: 45.5, color: '#00b8ef' },
  { name: 'Cash', value: 15.5, color: '#ff7dd1' },
  { name: 'Debit Card', value: 24.8, color: '#ff936f' },
  { name: 'Gift Card', value: 5.7, color: '#209fba' },
  { name: 'Mobile Pay', value: 8.6, color: '#8860ff' },
] as const

function PaymentChart() {
  return (
    <section className="genius-ai__chart" aria-label="Example payment methods chart">
      <div className="genius-ai__chart-heading">
        <strong>Chart Title</strong>
        <div className="genius-ai__tools">
          <button type="button" disabled aria-label="Chart options" title="Chart options coming soon"><MoreHorizontal /></button>
          <button type="button" disabled aria-label="Expand chart" title="Chart expansion coming soon"><Maximize2 /></button>
        </div>
      </div>
      <ul className="genius-ai__legend">
        {PAYMENT_METHODS.map(({ name, value, color }) => (
          <li key={name}><span style={{ background: color }} />{name} ({value}%)</li>
        ))}
      </ul>
      <svg className="genius-ai__pie" viewBox="0 0 260 160" role="img" aria-label="Credit Card 45.5%, Cash 15.5%, Debit Card 24.8%, Gift Card 5.7%, Mobile Pay 8.6%">
        <path fill="#00b8ef" d="M140 80 L196 80 A56 56 0 0 0 86.22 64.38 Z" />
        <path fill="#ff7dd1" d="M140 80 L86.22 64.38 A56 56 0 0 0 97.78 116.79 Z" />
        <path fill="#ff936f" d="M140 80 L97.78 116.79 A56 56 0 0 0 176.51 122.47 Z" />
        <path fill="#209fba" d="M140 80 L176.51 122.47 A56 56 0 0 0 189.06 107 Z" />
        <path fill="#8860ff" d="M140 80 L189.06 107 A56 56 0 0 0 196 80 Z" />
        <g fill="#636477" fontSize="9">
          <text x="150" y="19">45.5%</text>
          <text x="49" y="96">15.5%</text>
          <text x="105" y="149">24.8%</text>
          <text x="189" y="125">5.7%</text>
          <text x="204" y="100">8.6%</text>
        </g>
      </svg>
    </section>
  )
}

export function GeniusAIProvider({ children }: Readonly<{ children: ReactNode }>) {
  const [isOpen, setIsOpen] = useState(false)
  const [isExpanded, setIsExpanded] = useState(false)
  const [draft, setDraft] = useState('')
  const triggerRef = useRef<HTMLElement | null>(null)
  const inputRef = useRef<HTMLTextAreaElement | null>(null)
  const { pathname } = useLocation()
  const isDesktopRoute = pathname.startsWith('/d/')
  const isVisible = isOpen && isDesktopRoute

  useEffect(() => {
    if (isVisible) inputRef.current?.focus({ preventScroll: true })
  }, [isVisible])

  const open = (trigger: HTMLElement) => {
    triggerRef.current = trigger
    setIsOpen(true)
    if (isVisible) inputRef.current?.focus({ preventScroll: true })
  }

  const close = () => {
    setIsOpen(false)
    setIsExpanded(false)
    if (triggerRef.current?.isConnected) triggerRef.current.focus({ preventScroll: true })
  }

  return (
    <GeniusAIContext.Provider value={{ isOpen: isVisible, open }}>
      {children}
      {isVisible && (
        <aside
          id="genius-ai-window"
          className={`genius-ai${isExpanded ? ' genius-ai--expanded' : ''}`}
          role="region"
          aria-labelledby="genius-ai-title"
          onKeyDown={(event) => {
            if (event.key === 'Escape') {
              event.stopPropagation()
              close()
            }
          }}
        >
          <header className="genius-ai__header">
            <button type="button" disabled aria-label="Conversation history" title="Conversation history coming soon"><Menu /></button>
            <h2 id="genius-ai-title">Genius AI</h2>
            <div className="genius-ai__tools">
              <button type="button" aria-label={isExpanded ? 'Restore Genius AI window' : 'Expand Genius AI window'} onClick={() => setIsExpanded((expanded) => !expanded)}>
                {isExpanded ? <Minimize2 /> : <Maximize2 />}
              </button>
              <button type="button" disabled aria-label="Genius AI options" title="More options coming soon"><MoreHorizontal /></button>
              <button type="button" aria-label="Close Genius AI" onClick={close}><X /></button>
            </div>
          </header>
          <div className="genius-ai__conversation">
            <p className="genius-ai__timestamp">Mon, Feb 3, 2026 at 11:03 PM</p>
            <div className="genius-ai__question">What's our average ticket size this month?</div>
            <div className="genius-ai__answer">
              <span className="genius-ai__avatar" aria-hidden="true"><Sparkles /></span>
              <div className="genius-ai__answer-content">
                <p>Average ticket size for June (1–23) is <strong>$34.20</strong>, based on 6,841 completed transactions across 3 locations.</p>
                <PaymentChart />
                <div className="genius-ai__source">
                  <span><CodeXml aria-hidden="true" /> Staff Schedule</span>
                  <span>Updated Sep 10, 2:00 AM</span>
                </div>
                <div className="genius-ai__feedback">
                  <button type="button" disabled aria-label="Helpful response" title="Feedback coming soon"><ThumbsUp /></button>
                  <button type="button" disabled aria-label="Unhelpful response" title="Feedback coming soon"><ThumbsDown /></button>
                  <button type="button" disabled aria-label="Copy response" title="Copy response coming soon"><Copy /></button>
                </div>
              </div>
            </div>
          </div>
          <footer className="genius-ai__footer">
            <div className="genius-ai__composer">
              <textarea ref={inputRef} aria-label="Message Genius AI" placeholder="Type your message..." value={draft} onChange={(event) => setDraft(event.target.value)} />
              <button type="button" className="genius-ai__send" disabled aria-label="Send message" title="Message sending coming soon"><ArrowUp /></button>
            </div>
            <p>Genius AI can make mistakes. Please verify all information.</p>
          </footer>
        </aside>
      )}
    </GeniusAIContext.Provider>
  )
}
