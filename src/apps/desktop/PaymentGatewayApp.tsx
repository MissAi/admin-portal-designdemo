import { useEffect, useState } from 'react'
import { VegaButton, VegaCheckbox, VegaInput, VegaInputSelect, VegaModal, VegaTabGroup, VegaTooltip } from '@globalpayments/vega-react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import DiscardChangesIcon from '../../components/DiscardChangesIcon'
import PageSaveButton from '../../components/PageSaveButton'
import { DesktopFormLayout } from './DesktopFormLayout'
import { DesktopPageLayout } from './DesktopPageLayout'
import { DesktopSettingsArea } from './DesktopSettingsArea'
import { DesktopSideNavigation } from './DesktopSideNavigation'
import { getLocationSetupRoute, LOCATION_SETTINGS_NAV, LOCATION_SETUP_LOCATIONS } from './locationSettingsNavigation'
import {
  changePaymentSettings, EMPTY_PAYMENT_SETTINGS, EMV_OPTIONS, getBypassField, getMobyGatewayField, getMsrGatewayField,
  GIFT_CARD_OPTIONS, type LinkedField, needsPorticoCredentials, ONLINE_GATEWAY_OPTIONS,
  PAX_INTERFACE_OPTIONS, paymentSettingsComplete, TRANSACTION_OPTIONS, type CredentialField, type PaymentSettings,
} from './paymentGatewayRules'
import './PaymentGatewayApp.css'

const SETTINGS_TAB = { label: 'Settings', dataTarget: 'settings' }
const CREDENTIALS_TAB = { label: 'Portico Credentials *', dataTarget: 'portico-credentials' }

function SelectField({ label, value, options, placeholder, required, disabled, onChange }: Readonly<{
  label: string; value: string; options: readonly string[]; placeholder?: string; required?: boolean; disabled?: boolean; onChange: (value: string) => void
}>) {
  return <VegaInputSelect
    // Vega drops a value set in the same update as its source, and ignores a reset to ''; remount in those cases.
    key={`${options.join('|')}|${value ? 'set' : 'empty'}|${disabled ? 'locked' : 'open'}`}
    label={label}
    aria-label={label}
    selectType="single"
    placeholder={placeholder}
    required={required}
    disabled={disabled}
    value={value}
    source={options.map((option) => ({ id: option, displayName: option }))}
    vegaDropdownProps={{ searchable: false }}
    onVegaChange={(event: CustomEvent<string | string[]>) => {
      const selected = Array.isArray(event.detail) ? event.detail[0] : event.detail
      if (options.includes(selected)) onChange(selected)
    }}
  />
}

function CheckField({ label, description, checked, disabled, onChange }: Readonly<{
  label: string; description: string; checked: boolean; disabled?: boolean; onChange?: (checked: boolean) => void
}>) {
  return <div className="payment-check-field">
    <span>{label}</span>
    <div className="payment-check-field__control">
      <VegaCheckbox aria-label={label || description} data-aria-label={label || description} checked={checked} disabled={disabled}
        onVegaUserChange={(event: CustomEvent<string | boolean>) => onChange?.(event.detail === true || event.detail === 'true')}>
        {description}
      </VegaCheckbox>
    </div>
  </div>
}

function PaymentForm({ settings, onChange }: Readonly<{
  settings: PaymentSettings; onChange: (patch: Partial<PaymentSettings>) => void
}>) {
  const linkedSelect = (label: string, field: LinkedField, key: 'bypass' | 'msrGateway' | 'mobyGateway', placeholder?: string, required = false) => <SelectField
    label={label} value={field.value} options={field.options} placeholder={placeholder} disabled={field.disabled} required={required}
    onChange={(value) => onChange({ [key]: value })} />
  return <div className="payment-form">
    <section className="payment-form__section" aria-labelledby="payment-in-store-title">
      <h2 id="payment-in-store-title">In-Store Settings</h2>
      <div className="payment-form__grid">
        <SelectField label="EMV Solution" value={settings.emv} options={EMV_OPTIONS} placeholder="Select EMV Solution" onChange={(value) => onChange({ emv: value })} />
        {linkedSelect('Bypass Payment Terminal for Tips, Voids and Refunds', getBypassField(settings), 'bypass')}
        {settings.emv === 'PAX' && <div className="payment-form__full">
          <SelectField label="PAX Interface" value={settings.paxInterface} options={PAX_INTERFACE_OPTIONS} onChange={(value) => onChange({ paxInterface: value })} />
        </div>}
        <CheckField label="MSR" description="Using MSR transaction in-store." checked={settings.msr} onChange={(checked) => onChange({ msr: checked })} />
        {linkedSelect('MSR Gateway', getMsrGatewayField(settings), 'msrGateway', 'Select Payment Gateway', settings.msr)}
        <CheckField label="Moby" description="Using card reader." checked={settings.moby} onChange={(checked) => onChange({ moby: checked })} />
        {linkedSelect('Moby Gateway', getMobyGatewayField(settings), 'mobyGateway', 'Select Payment Gateway', settings.moby)}
      </div>
      <CheckField label="Allow Manual Entry for Credit Cards"
        description="Allowing POS users to enter credit cards manually may be accompanied with additional fees."
        checked={settings.manualEntry} onChange={(checked) => onChange({ manualEntry: checked })} />
      <SelectField label="Transaction Method" value={settings.transaction} options={TRANSACTION_OPTIONS} placeholder="None" required onChange={(value) => onChange({ transaction: value })} />
      <SelectField label="Gift Card" value={settings.giftCard} options={GIFT_CARD_OPTIONS} onChange={(value) => onChange({ giftCard: value })} />
    </section>
    <section className="payment-form__section" aria-labelledby="payment-online-title">
      <h2 id="payment-online-title">Online Settings</h2>
      <SelectField label="Online Gateway" value={settings.onlineGateway} options={ONLINE_GATEWAY_OPTIONS} placeholder="None" required onChange={(value) => onChange({ onlineGateway: value })} />
      <SelectField label="Transaction Method" value={settings.onlineTransaction} options={TRANSACTION_OPTIONS} placeholder="None" onChange={(value) => onChange({ onlineTransaction: value })} />
      <CheckField label="Heartland Gift"
        description="Allows Heartland Gift purchase and redemption online while still allowing gift to be processed through PAX terminals in-store."
        checked={settings.heartlandGift} onChange={(checked) => onChange({ heartlandGift: checked })} />
    </section>
  </div>
}

function PorticoCredentialsForm({ settings, onChange }: Readonly<{
  settings: PaymentSettings; onChange: (patch: Partial<PaymentSettings>) => void
}>) {
  const textField = (key: CredentialField, label: string, password = false) => <VegaInput
    key={key} label={label} aria-label={label} value={settings[key]} required
    type={password ? 'password' : 'text'}
    onVegaChange={(event: Event) => onChange({ [key]: (event.currentTarget as HTMLInputElement).value })}
  />
  return <section className="payment-form__grid" aria-label="Portico credentials">
    {textField('siteId', 'Site ID')}
    {textField('licenseId', 'License ID')}
    <div className="payment-form__full">{textField('deviceId', 'Device ID')}</div>
    {textField('username', 'Username')}
    {textField('password', 'Password', true)}
  </section>
}

export default function PaymentGatewayApp() {
  const [searchParams] = useSearchParams()
  const location = searchParams.get('location') || 'HPOS BA Demo'
  return <PaymentGatewaySettings key={location} location={location} />
}

function PaymentGatewaySettings({ location }: Readonly<{ location: string }>) {
  const navigate = useNavigate()
  const [saved, setSaved] = useState<PaymentSettings>({ ...EMPTY_PAYMENT_SETTINGS })
  const [draft, setDraft] = useState<PaymentSettings>(saved)
  const [selectedTab, setSelectedTab] = useState(SETTINGS_TAB.dataTarget)
  const [pendingRoute, setPendingRoute] = useState<string | null>(null)
  const [hasSaved, setHasSaved] = useState(false)
  const isDirty = JSON.stringify(saved) !== JSON.stringify(draft)
  const showCredentials = needsPorticoCredentials(draft)
  const tab = showCredentials ? selectedTab : SETTINGS_TAB.dataTarget
  const updateDraft = (patch: Partial<PaymentSettings>) => { setDraft((current) => changePaymentSettings(current, patch)) }
  useEffect(() => {
    const preventClose = (event: BeforeUnloadEvent) => {
      if (isDirty) { event.preventDefault(); event.returnValue = '' }
    }
    window.addEventListener('beforeunload', preventClose)
    return () => window.removeEventListener('beforeunload', preventClose)
  }, [isDirty])
  const visit = (route: string) => {
    if (isDirty) setPendingRoute(route)
    else void navigate(route)
  }
  const discard = () => { setDraft({ ...saved }); setSelectedTab(SETTINGS_TAB.dataTarget) }
  const save = () => {
    setSaved({ ...draft })
    setHasSaved(true)
  }
  const actionButton = (action: 'discard' | 'audit', showLabel: boolean) => {
    const isDiscard = action === 'discard'
    const label = isDiscard ? 'Discard Changes' : 'Audit Trail'
    const button = <button type="button" className={showLabel ? 'rbd-label-btn' : 'rbd-icon-btn rbd-icon-btn--plain'}
      aria-label={label} disabled={isDiscard && !isDirty}
      onClick={isDiscard ? discard : undefined}>
      {isDiscard
        ? <DiscardChangesIcon size={showLabel ? 16 : 18} disabled={!isDirty} tone={isDirty ? 'action' : 'neutral'} />
        : <span className="rbd-action-icon payment-audit-icon" aria-hidden="true" />}
      {showLabel && <span>{label}</span>}
    </button>
    return showLabel ? button : <VegaTooltip text={label} trigger="hover" placement="top">{button}</VegaTooltip>
  }
  const actionRow = (showLabel: boolean) => <>
    {actionButton('discard', showLabel)}
    {hasSaved && <>
      <span className="rbd-actions__icon-divider" aria-hidden="true" />
      {actionButton('audit', showLabel)}
    </>}
  </>
  return <DesktopPageLayout
    headerProps={{ title: 'Redwood Grill', subtitle: 'Location Setup', location, locations: LOCATION_SETUP_LOCATIONS,
      onLocationSelect: (next) => {
        if (next === location) return
        visit(next === 'All locations' ? '/d/account-permissions' : `/d/payment-gateway?location=${encodeURIComponent(next)}`)
      } }}
    currentFeatureName="Payment Gateway"
    primaryNavigation={{ scope: 'location', activeItem: 'Location Setup' }}
    onNavigate={visit}
    navigation={<DesktopSideNavigation items={LOCATION_SETTINGS_NAV} selectedItem="Payment Gateway" ariaLabel="Location setup sections"
      onSelect={(section) => { if (section !== 'Payment Gateway') visit(getLocationSetupRoute(section, location)) }} />}
  >
    <DesktopSettingsArea className="payment-settings" ariaLabel="Payment gateway settings"
      header={<div className="payment-actions">
        <div className="payment-discard-action" role="toolbar" aria-label="Payment settings actions">
          <div className="payment-discard-action__icons">{actionRow(false)}</div>
          <div className="payment-discard-action__labels">{actionRow(true)}</div>
        </div>
        <PageSaveButton size="small" isDirty={isDirty && paymentSettingsComplete(draft)} onSave={save} />
      </div>}
      secondaryHeader={<VegaTabGroup className="payment-tabs" variant="primary" gap="size-8" showCloseButton={false}
        tabItems={showCredentials ? [SETTINGS_TAB, CREDENTIALS_TAB] : [SETTINGS_TAB]} selectedTabDataTarget={tab}
        onVegaClick={(event: CustomEvent<string>) => setSelectedTab(event.detail)} />}
    >
      <DesktopFormLayout ariaLabel={tab === SETTINGS_TAB.dataTarget ? 'Payment gateway settings form' : 'Portico credentials form'}>
        {tab === SETTINGS_TAB.dataTarget
          ? <PaymentForm settings={draft} onChange={updateDraft} />
          : <PorticoCredentialsForm settings={draft} onChange={updateDraft} />}
      </DesktopFormLayout>
    </DesktopSettingsArea>
    <VegaModal open={pendingRoute !== null} size={480} backdrop="static" corners="rounded-8" showCloseButton handleClose={() => true} onVegaClose={() => setPendingRoute(null)}>
      <div slot="modal-title">Leave without saving?</div>
      <div slot="modal-content">Your changes to Payment Gateway will be lost if you leave this page.</div>
      <div slot="modal-footer" className="payment-dialog-actions">
        <VegaButton label="Stay" variant="secondary" size="small" onVegaClick={() => setPendingRoute(null)} />
        <VegaButton label="Leave Without Saving" variant="primary" size="small" onVegaClick={() => {
          if (pendingRoute) { setDraft({ ...saved }); void navigate(pendingRoute); setPendingRoute(null) }
        }} />
      </div>
    </VegaModal>
  </DesktopPageLayout>
}
