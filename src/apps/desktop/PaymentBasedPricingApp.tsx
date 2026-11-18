import { useEffect, useState } from 'react'
import { VegaButton, VegaModal } from '@globalpayments/vega-react'
import { Banknote, Check, ChevronDown, Clock3, CreditCard, ExternalLink, Tag, Trash2, TriangleAlert, X } from 'lucide-react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import DiscardChangesIcon from '../../components/DiscardChangesIcon'
import PageSaveButton from '../../components/PageSaveButton'
import { DesktopFormLayout } from './DesktopFormLayout'
import { DesktopPageLayout } from './DesktopPageLayout'
import { DesktopSettingsArea } from './DesktopSettingsArea'
import { DesktopSideNavigation } from './DesktopSideNavigation'
import { getLocationSetupRoute, LOCATION_SETTINGS_NAV, LOCATION_SETUP_LOCATIONS, PAYMENT_BASED_PRICING_SECTIONS } from './locationSettingsNavigation'
import './PaymentBasedPricingApp.css'

const TITLE = 'Payment-Based Pricing'
const PRICING_MODES = [
  { value: 'none', label: 'None', icon: CreditCard, description: 'Uses the same price for every payment method. No cash discount or dual pricing is applied at this location.' },
  { value: 'dual', label: 'Dual Pricing', icon: Tag, description: 'Displays two prices for every item (a cash price and a card price) thereby offering payment flexibility to the customer.' },
  { value: 'discount', label: 'Cash Discount', icon: Banknote, description: 'Offset processing costs by providing a discount to customers paying with cash.' },
] as const
const DISCOUNT_RATES = ['2.00', '2.50', '3.00', '3.50', '4.00', '4.50', '5.00']
const PAYMENT_TYPES = ['Appetisers', 'Special'] as const
type PaymentType = typeof PAYMENT_TYPES[number]
type PricingMode = typeof PRICING_MODES[number]['value']
type PricingVariant = 'radio' | 'dropdown'
type PricingSettings = Readonly<{
  mode: PricingMode
  dualRate: string
  discountRate: string
  dualPayments: readonly PaymentType[]
  discountPayments: readonly PaymentType[]
}>
const INITIAL_SETTINGS: PricingSettings = {
  mode: 'none', dualRate: '3.50', discountRate: '3.50',
  dualPayments: PAYMENT_TYPES, discountPayments: PAYMENT_TYPES,
}

function PricingModeDropdown({ value, onChange }: Readonly<{
  value: PricingMode; onChange: (mode: PricingMode) => void
}>) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null)
  const selectedIndex = PRICING_MODES.findIndex((mode) => mode.value === value)
  const { label } = PRICING_MODES[selectedIndex]
  const open = activeIndex !== null
  const select = (mode: PricingMode) => {
    onChange(mode)
    setActiveIndex(null)
  }
  return <div className="pricing-dropdown">
    <label htmlFor="pricing-mode">{TITLE}</label>
    <div className="pricing-dropdown__control">
      <button id="pricing-mode" type="button" className="pricing-dropdown__trigger" role="combobox"
        aria-expanded={open} aria-haspopup="listbox" aria-controls={open ? 'pricing-mode-options' : undefined}
        aria-activedescendant={open ? `pricing-option-${PRICING_MODES[activeIndex].value}` : undefined}
        onBlur={() => setActiveIndex(null)}
        onClick={(event) => {
          event.currentTarget.focus()
          setActiveIndex(open ? null : selectedIndex)
        }}
        onKeyDown={(event) => {
          switch (event.key) {
            case 'ArrowDown':
            case 'ArrowUp':
              event.preventDefault()
              setActiveIndex(open
                ? Math.max(0, Math.min(PRICING_MODES.length - 1, activeIndex + (event.key === 'ArrowDown' ? 1 : -1)))
                : selectedIndex)
              break
            case 'Home':
            case 'End':
              if (!open) return
              event.preventDefault()
              setActiveIndex(event.key === 'Home' ? 0 : PRICING_MODES.length - 1)
              break
            case 'Enter':
            case ' ':
              event.preventDefault()
              if (open) select(PRICING_MODES[activeIndex].value)
              else setActiveIndex(selectedIndex)
              break
            case 'Escape':
              if (!open) return
              event.preventDefault()
              event.stopPropagation()
              setActiveIndex(null)
              break
          }
        }}>
        <span>{label}</span>
        <ChevronDown className="pricing-dropdown__chevron" size={18} aria-hidden="true" />
      </button>
      {open && <ul id="pricing-mode-options" className="pricing-dropdown__options" role="listbox" aria-label="Pricing modes">
        {PRICING_MODES.map(({ value: mode, label: optionLabel, icon: Icon, description }, index) =>
          <li key={mode} id={`pricing-option-${mode}`} role="option" aria-selected={value === mode}
            aria-labelledby={`pricing-option-label-${mode}`} aria-describedby={`pricing-option-description-${mode}`}
            className={index === activeIndex ? 'is-highlighted' : undefined}
            onMouseDown={(event) => event.preventDefault()} onClick={() => select(mode)}>
            <span className="pricing-mode__icon"><Icon size={18} aria-hidden="true" /></span>
            <span className="pricing-mode__copy">
              <span id={`pricing-option-label-${mode}`}>{optionLabel}</span>
              <span id={`pricing-option-description-${mode}`}>{description}</span>
            </span>
            {value === mode && <Check className="pricing-dropdown__check" size={18} aria-hidden="true" />}
          </li>
        )}
      </ul>}
    </div>
  </div>
}

function PricingModeControl({ variant, value, onChange }: Readonly<{
  variant: PricingVariant; value: PricingMode; onChange: (mode: PricingMode) => void
}>) {
  if (variant === 'dropdown') return <PricingModeDropdown value={value} onChange={onChange} />
  return <fieldset className="pricing-modes">
    <legend>{TITLE}</legend>
    {PRICING_MODES.map(({ value: mode, label, icon: Icon, description }) => <label key={mode} className="pricing-mode">
      <span className="pricing-mode__icon"><Icon size={22} aria-hidden="true" /></span>
      <span className="pricing-mode__copy">
        <span id={`pricing-label-${mode}`}>{label}</span>
        <span id={`pricing-description-${mode}`}>{description}</span>
      </span>
      <input type="radio" name="pricing-mode" value={mode} checked={value === mode} onChange={() => onChange(mode)}
        aria-labelledby={`pricing-label-${mode}`} aria-describedby={`pricing-description-${mode}`} />
    </label>)}
  </fieldset>
}

function ReferenceSelect({ label, option }: Readonly<{ label: string; option: string }>) {
  return <label className="pricing-field">
    {label}
    <span className="pricing-select">
      <select value={option} disabled title="Additional options are TBD"><option>{option}</option></select>
      <ChevronDown size={18} aria-hidden="true" />
    </span>
  </label>
}

function EligiblePayments({ title, payments, onChange }: Readonly<{
  title: string; payments: readonly PaymentType[]; onChange: (payments: readonly PaymentType[]) => void
}>) {
  const available = PAYMENT_TYPES.filter((type) => !payments.includes(type))
  return <section className="pricing-payments" aria-labelledby="pricing-payments-heading">
    <div className="pricing-payments__heading">
      <h3 id="pricing-payments-heading">{title}</h3>
      <button type="button" className="pricing-icon pricing-icon--danger" aria-label="Remove all eligible payments"
        title="Remove all eligible payments" disabled={!payments.length} onClick={() => onChange([])}><Trash2 size={18} /></button>
    </div>
    {payments.map((type) => <div className="pricing-payment" key={type}>
      <span className="pricing-payment__name">{type}</span>
      <button type="button" className="pricing-icon" aria-label={`Open ${type} (TBD)`} title="Open payment type (TBD)" disabled><ExternalLink size={16} /></button>
      <button type="button" className="pricing-icon" aria-label={`Remove ${type}`} title={`Remove ${type}`} onClick={() => onChange(payments.filter((item) => item !== type))}><Trash2 size={16} /></button>
    </div>)}
    <span className="pricing-select">
      <select aria-label="Select a Payment Type" value="" disabled={!available.length} onChange={(event) => {
        const type = available.find((item) => item === event.target.value)
        if (type) onChange([...payments, type])
      }}>
        <option value="" disabled>Select a Payment Type</option>
        {available.map((type) => <option key={type}>{type}</option>)}
      </select>
      <ChevronDown size={18} aria-hidden="true" />
    </span>
  </section>
}

export default function PaymentBasedPricingApp({ variant }: Readonly<{ variant: PricingVariant }>) {
  const [searchParams] = useSearchParams()
  const location = searchParams.get('location') || 'HPOS BA Demo'
  return <PaymentBasedPricingSettings key={`${variant}:${location}`} variant={variant} location={location} />
}

function PaymentBasedPricingSettings({ variant, location }: Readonly<{ variant: PricingVariant; location: string }>) {
  const section = PAYMENT_BASED_PRICING_SECTIONS[variant === 'radio' ? 0 : 1]
  const navigate = useNavigate()
  const [saved, setSaved] = useState(INITIAL_SETTINGS)
  const [draft, setDraft] = useState(saved)
  const [showWarning, setShowWarning] = useState(true)
  const [status, setStatus] = useState('')
  const [pendingRoute, setPendingRoute] = useState<string | null>(null)
  const isDirty = JSON.stringify(draft) !== JSON.stringify(saved)
  const isValid = draft.mode !== 'dual' || /^\d+(?:\.\d+)?$/.test(draft.dualRate.trim()) && Number.isFinite(Number(draft.dualRate))

  useEffect(() => {
    if (!isDirty) return
    const preventClose = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = '' }
    window.addEventListener('beforeunload', preventClose)
    return () => window.removeEventListener('beforeunload', preventClose)
  }, [isDirty])

  const visit = (route: string) => {
    if (isDirty) setPendingRoute(route)
    else void navigate(route)
  }
  const update = (patch: Partial<PricingSettings>) => {
    setDraft((current) => ({ ...current, ...patch }))
    setStatus('')
  }
  const save = () => {
    setSaved(draft)
    setShowWarning(false)
    setStatus('Payment-Based Pricing saved for this page session.')
  }

  return <DesktopPageLayout
    headerProps={{ title: 'Redwood Grill', subtitle: 'Location Setup', location, locations: LOCATION_SETUP_LOCATIONS,
      onLocationSelect: (next) => {
        if (next !== location) visit(next === 'All locations' ? '/d/account-permissions' : getLocationSetupRoute(section, next))
      } }}
    currentFeatureName={TITLE}
    primaryNavigation={{ scope: 'location', activeItem: 'Location Setup' }}
    onNavigate={visit}
    banner={showWarning && <div className="pricing-warning" role="region" aria-label="Payment-Based Pricing setup notice">
      <TriangleAlert size={22} aria-hidden="true" />
      <p>'Payment-Based Pricing' is enabled but not configured yet. Please visit the 'Payment-Based Pricing' screen under Location Setup to complete setup.</p>
      <button type="button" className="pricing-icon" aria-label="Dismiss setup notice" onClick={() => setShowWarning(false)}><X size={20} /></button>
    </div>}
    navigation={<DesktopSideNavigation items={LOCATION_SETTINGS_NAV} selectedItem={section} ariaLabel="Location setup sections"
      onSelect={(next) => { if (next !== section) visit(getLocationSetupRoute(next, location)) }} />}
  >
    <DesktopSettingsArea className="pricing-settings" ariaLabel="Payment-Based Pricing settings"
      header={<div className="pricing-actions">
        <button type="button" className="pricing-icon" aria-label="Discard changes" title="Discard changes" disabled={!isDirty}
          onClick={() => { setDraft(saved); setStatus('Changes discarded.') }}>
          <DiscardChangesIcon disabled={!isDirty} tone={isDirty ? 'action' : 'neutral'} />
        </button>
        <button type="button" className="pricing-icon" aria-label="Change history (TBD)" title="Change history (TBD)" disabled><Clock3 size={18} /></button>
        <PageSaveButton size="small" isDirty={isDirty && isValid} onSave={save} />
      </div>}
    >
      <DesktopFormLayout ariaLabel="Pricing configuration">
        <PricingModeControl variant={variant} value={draft.mode} onChange={(mode) => update({ mode })} />
        {draft.mode !== 'none' && <div className="pricing-details">
          {draft.mode === 'dual' ? <>
            <ReferenceSelect label="Dual Pricing Calculation Method" option="Percentage % Markup (Sets all current pricing to the Cash Price)" />
            <label className="pricing-field">
              <span>Dual Pricing Percentage (%) <span className="pricing-required" aria-hidden="true">*</span></span>
              <input type="text" inputMode="decimal" required value={draft.dualRate} aria-invalid={!isValid}
                aria-describedby={isValid ? undefined : 'pricing-rate-error'} onChange={(event) => update({ dualRate: event.target.value })} />
              {!isValid && <span id="pricing-rate-error" className="pricing-required">Enter a valid percentage.</span>}
            </label>
            <ReferenceSelect label="Rounding Options" option="No Rounding (Default)" />
            <ReferenceSelect label="Select Increments" option="$0.01" />
            <EligiblePayments key="dual" title="Eligible Cash Price Payments" payments={draft.dualPayments} onChange={(dualPayments) => update({ dualPayments })} />
          </> : <>
            <fieldset className="pricing-rates">
              <legend>Cash Discount Percentage (%) <span className="pricing-required" aria-hidden="true">*</span></legend>
              <div>{DISCOUNT_RATES.map((rate) => <label key={rate}>
                <input type="radio" name="cash-discount-rate" checked={draft.discountRate === rate} required onChange={() => update({ discountRate: rate })} />
                <span>{rate}%</span>
              </label>)}</div>
            </fieldset>
            <EligiblePayments key="discount" title="Eligible Cash Discount Payments" payments={draft.discountPayments} onChange={(discountPayments) => update({ discountPayments })} />
          </>}
        </div>}
        <div className="pricing-status" role="status">{status}</div>
      </DesktopFormLayout>
    </DesktopSettingsArea>
    <VegaModal open={pendingRoute !== null} size={480} backdrop="static" corners="rounded-8" showCloseButton
      handleClose={() => true} onVegaClose={() => setPendingRoute(null)}>
      <div slot="modal-title">Leave without saving?</div>
      <div slot="modal-content">Your changes to Payment-Based Pricing will be lost if you leave this page.</div>
      <div slot="modal-footer" className="pricing-actions">
        <VegaButton label="Stay" variant="secondary" size="small" onVegaClick={() => setPendingRoute(null)} />
        <VegaButton label="Leave Without Saving" variant="primary" size="small" onVegaClick={() => {
          if (pendingRoute) {
            setPendingRoute(null)
            setDraft(saved)
            void navigate(pendingRoute)
          }
        }} />
      </div>
    </VegaModal>
  </DesktopPageLayout>
}
