export const EMV_OPTIONS = ['None', 'PAX', 'Pay App/UPA', 'Monetary/Datacap Trancloud', 'DC Direct'] as const
export const BYPASS_OPTIONS = ['None', 'TSYS', 'Datacap', 'Portico'] as const
export const PAX_INTERFACE_OPTIONS = ['Heartland SDK', 'Legacy (Stable)'] as const
export const MSR_GATEWAY_OPTIONS = ['Datacap', 'BridgePay', 'Monetary'] as const
export const MOBY_GATEWAY_OPTIONS = ['TSYS', 'Portico'] as const
export const TRANSACTION_OPTIONS = ['Auth/Capture', 'Sale/Adjust'] as const
export const GIFT_CARD_OPTIONS = ['None', 'BridgePay', 'Datacap', 'Genius Gift', 'PAX', 'Paytronix'] as const
export const ONLINE_GATEWAY_OPTIONS = ['BridgePay', 'Monetary/Datacap', 'Portico'] as const

export const CREDENTIAL_FIELDS = ['siteId', 'licenseId', 'deviceId', 'username', 'password'] as const
export type CredentialField = typeof CREDENTIAL_FIELDS[number]

export type PaymentSettings = Record<CredentialField, string> & {
  emv: string
  bypass: string
  paxInterface: string
  msr: boolean
  msrGateway: string
  moby: boolean
  mobyGateway: string
  manualEntry: boolean
  transaction: string
  giftCard: string
  onlineGateway: string
  onlineTransaction: string
  heartlandGift: boolean
}

export const EMPTY_PAYMENT_SETTINGS: PaymentSettings = {
  emv: '', bypass: 'None', paxInterface: '', msr: false, msrGateway: '', moby: false, mobyGateway: '',
  manualEntry: false, transaction: '', giftCard: 'None', onlineGateway: '', onlineTransaction: '', heartlandGift: false,
  siteId: '', licenseId: '', deviceId: '', username: '', password: '',
}

export type LinkedField = { value: string; options: readonly string[]; disabled: boolean }

const TRANCLOUD = 'Monetary/Datacap Trancloud'

function linked(choice: string, options: readonly string[], locked: string | null = null, active = true): LinkedField {
  // A locked gateway only shows its value while its feature checkbox is on.
  if (locked !== null) return { value: active ? locked : '', options: [locked], disabled: true }
  // A stored choice that the current EMV solution no longer offers is shown as unselected.
  return { value: options.includes(choice) ? choice : '', options, disabled: false }
}

export function getBypassField(settings: Pick<PaymentSettings, 'emv' | 'bypass'>) {
  if (settings.emv === 'None') return linked(settings.bypass, BYPASS_OPTIONS, 'None')
  if (settings.emv === 'DC Direct') return linked(settings.bypass, BYPASS_OPTIONS, 'Datacap')
  return linked(settings.bypass, BYPASS_OPTIONS)
}

type GatewaySetup = { options: readonly string[]; lock: string | null }

function msrSetup(settings: Pick<PaymentSettings, 'emv' | 'bypass'>): GatewaySetup {
  if (settings.emv === 'DC Direct') return { options: MSR_GATEWAY_OPTIONS, lock: 'Datacap' }
  if (settings.emv === TRANCLOUD) {
    // Monetary and Datacap are the same processor; Bypass lists it as Datacap.
    return { options: ['Monetary', 'Datacap'], lock: getBypassField(settings).value === 'Datacap' ? 'Datacap' : null }
  }
  if (settings.emv === 'PAX') return { options: ['None', 'BridgePay', 'Monetary'], lock: null }
  return { options: MSR_GATEWAY_OPTIONS, lock: null }
}

function mobySetup(settings: Pick<PaymentSettings, 'emv' | 'bypass'>): GatewaySetup {
  const bypass = getBypassField(settings).value
  return {
    options: settings.emv === 'DC Direct' ? ['None', 'Portico'] : MOBY_GATEWAY_OPTIONS,
    lock: bypass === 'Portico' || bypass === 'TSYS' ? bypass : null,
  }
}

export function getMsrGatewayField(settings: Pick<PaymentSettings, 'emv' | 'bypass' | 'msr' | 'msrGateway'>) {
  const { options, lock } = msrSetup(settings)
  return linked(settings.msrGateway, options, lock, settings.msr)
}

export function getMobyGatewayField(settings: Pick<PaymentSettings, 'emv' | 'bypass' | 'moby' | 'mobyGateway'>) {
  const { options, lock } = mobySetup(settings)
  return linked(settings.mobyGateway, options, lock, settings.moby)
}

export function needsPorticoCredentials(settings: Pick<PaymentSettings, 'emv' | 'bypass'>) {
  return settings.emv === 'PAX' && getBypassField(settings).value === 'Portico'
}

export function changePaymentSettings(current: PaymentSettings, patch: Partial<PaymentSettings>): PaymentSettings {
  const next = { ...current, ...patch }
  if (next.emv !== current.emv) next.paxInterface = next.emv === 'PAX' ? 'Legacy (Stable)' : ''
  // Becoming linked to a gateway turns its feature on; the user may still turn it off afterwards.
  const msrLock = msrSetup(next).lock
  if (msrLock !== null && msrLock !== msrSetup(current).lock) next.msr = true
  const mobyLock = mobySetup(next).lock
  if (mobyLock !== null && mobyLock !== mobySetup(current).lock) next.moby = true
  if (patch.msr === false) next.msrGateway = ''
  if (patch.moby === false) next.mobyGateway = ''
  if (!needsPorticoCredentials(next)) CREDENTIAL_FIELDS.forEach((field) => { next[field] = '' })
  return next
}

export function paymentSettingsComplete(settings: PaymentSettings) {
  if (!settings.transaction || !settings.onlineGateway) return false
  if (settings.msr && !getMsrGatewayField(settings).value) return false
  if (settings.moby && !getMobyGatewayField(settings).value) return false
  return !needsPorticoCredentials(settings) || CREDENTIAL_FIELDS.every((field) => settings[field].trim().length > 0)
}
