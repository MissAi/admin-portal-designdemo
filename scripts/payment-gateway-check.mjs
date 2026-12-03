import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import ts from 'typescript'

const source = readFileSync(new URL('../src/apps/desktop/paymentGatewayRules.ts', import.meta.url), 'utf8')
const { outputText } = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext } })
const rules = await import(`data:text/javascript;base64,${Buffer.from(outputText).toString('base64')}`)
const {
  EMV_OPTIONS, BYPASS_OPTIONS, EMPTY_PAYMENT_SETTINGS, changePaymentSettings, getBypassField,
  getMobyGatewayField, getMsrGatewayField, needsPorticoCredentials, paymentSettingsComplete,
} = rules

const view = (field) => `${field.value}|${field.options.join(',')}|${field.disabled ? 'locked' : 'open'}`
const at = (patch) => ({ ...EMPTY_PAYMENT_SETTINGS, ...patch })

assert.equal(EMPTY_PAYMENT_SETTINGS.bypass, 'None')

// EMV = None: Bypass fixed to None, MSR Gateway free across the full list.
assert.equal(view(getBypassField(at({ emv: 'None', bypass: 'TSYS' }))), 'None|None|locked')
assert.equal(view(getMsrGatewayField(at({ emv: 'None', msrGateway: 'BridgePay' }))), 'BridgePay|Datacap,BridgePay,Monetary|open')

// EMV = Trancloud: MSR limited to Monetary/Datacap; Bypass Datacap forces MSR Datacap.
assert.equal(view(getMsrGatewayField(at({ emv: 'Monetary/Datacap Trancloud', msrGateway: 'Monetary' }))), 'Monetary|Monetary,Datacap|open')
assert.equal(view(getMsrGatewayField(at({ emv: 'Monetary/Datacap Trancloud', msrGateway: 'BridgePay' }))), '|Monetary,Datacap|open')
assert.equal(view(getMsrGatewayField(at({ emv: 'Monetary/Datacap Trancloud', bypass: 'Datacap', msrGateway: 'Monetary' }))), 'Datacap|Datacap|locked')
assert.equal(getBypassField(at({ emv: 'Monetary/Datacap Trancloud', bypass: 'Portico' })).disabled, false)

// EMV = DC Direct: Bypass and MSR fixed to Datacap; Moby offers None/Portico.
const dc = at({ emv: 'DC Direct', bypass: 'Portico', msrGateway: 'BridgePay', mobyGateway: 'TSYS' })
assert.equal(view(getBypassField(dc)), 'Datacap|Datacap|locked')
assert.equal(view(getMsrGatewayField(dc)), 'Datacap|Datacap|locked')
assert.equal(view(getMobyGatewayField(dc)), '|None,Portico|open')
assert.equal(view(getMobyGatewayField({ ...dc, mobyGateway: 'Portico' })), 'Portico|None,Portico|open')

// EMV = PAX: MSR offers None/BridgePay/Monetary; Bypass Portico/TSYS locks Moby.
assert.equal(view(getMsrGatewayField(at({ emv: 'PAX', msrGateway: 'Datacap' }))), '|None,BridgePay,Monetary|open')
assert.equal(view(getMobyGatewayField(at({ emv: 'PAX', bypass: 'TSYS', mobyGateway: 'Portico' }))), 'TSYS|TSYS|locked')
assert.equal(view(getMobyGatewayField(at({ emv: 'PAX', bypass: 'Portico' }))), 'Portico|Portico|locked')

for (const emv of EMV_OPTIONS) for (const bypass of BYPASS_OPTIONS) {
  assert.equal(needsPorticoCredentials({ emv, bypass }), emv === 'PAX' && bypass === 'Portico')
}

let draft = changePaymentSettings(EMPTY_PAYMENT_SETTINGS, { emv: 'PAX' })
assert.equal(draft.paxInterface, 'Legacy (Stable)')
assert.equal(changePaymentSettings(draft, { paxInterface: 'Heartland SDK' }).paxInterface, 'Heartland SDK')
draft = changePaymentSettings(draft, { emv: 'DC Direct' })
assert.equal(draft.paxInterface, '')

// The merchant's own choice returns once a lock or option restriction is lifted.
draft = changePaymentSettings(at({ msrGateway: 'BridgePay' }), { emv: 'DC Direct' })
assert.equal(getMsrGatewayField(changePaymentSettings(draft, { emv: 'Pay App/UPA' })).value, 'BridgePay')

const base = changePaymentSettings(EMPTY_PAYMENT_SETTINGS, { transaction: 'Auth/Capture', onlineGateway: 'Portico' })
assert.equal(paymentSettingsComplete(EMPTY_PAYMENT_SETTINGS), false)
assert.equal(paymentSettingsComplete(base), true)
let portico = changePaymentSettings(base, { emv: 'PAX', bypass: 'Portico' })
assert.equal(paymentSettingsComplete(portico), false)
portico = changePaymentSettings(portico, { siteId: '1', licenseId: '2', deviceId: '3', username: 'demo', password: 'demo' })
assert.equal(paymentSettingsComplete(portico), true)
assert.equal(paymentSettingsComplete({ ...portico, deviceId: ' ' }), false)
const hidden = changePaymentSettings(portico, { bypass: 'TSYS' })
assert.equal(hidden.siteId, '')
assert.equal(paymentSettingsComplete(hidden), true)

console.log('PASS: EMV/Bypass combinations, PAX default, gateway locks, Portico Credentials tab and required fields.')
