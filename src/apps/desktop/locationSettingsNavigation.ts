export const PAYMENT_BASED_PRICING_SECTIONS = ['Payment-Based Pricing 1', 'Payment-Based Pricing 2'] as const

export const LOCATION_SETTINGS_NAV = ['Settings', 'Online Ordering', 'App Ordering', ...PAYMENT_BASED_PRICING_SECTIONS, 'Rooms', 'Custom Tender', 'Paid In & Out Types', 'Payout Apportions', 'Tip Out Types', 'Dayparts', 'Payment Gateway', 'Staff', 'Job Types', 'Labor Categories', 'Scheduled Shifts', 'Permissions', 'Report Access', 'Break Types', 'Time Punches', 'Clock In Messages', 'Authorized Devices', 'Payment Terminals', 'Printers', 'Display Formats', 'Customer Receipt', 'Quickbooks']

export const LOCATION_SETUP_LOCATIONS = ['All locations', 'HPOS BA Demo', 'Ange - Mobile Save', 'Gioia Loc', 'Gioia Loc RN', 'Rebecca APv2', 'Rebecca Loc', 'Rebecca Loc RN']

export function getDedicatedLocationSetupPath(section: string): string | undefined {
  switch (section) {
    case PAYMENT_BASED_PRICING_SECTIONS[0]: return '/d/payment-based-pricing-1'
    case PAYMENT_BASED_PRICING_SECTIONS[1]: return '/d/payment-based-pricing-2'
    case 'Payment Gateway': return '/d/payment-gateway'
    case 'Scheduled Shifts': return '/d/scheduled-shifts'
  }
}

export function getLocationSetupRoute(section: string, location: string): string {
  const query = `?location=${encodeURIComponent(location)}`
  const dedicatedPath = getDedicatedLocationSetupPath(section)
  return dedicatedPath ? `${dedicatedPath}${query}` : `/d/customer-receipt${query}&section=${encodeURIComponent(section)}`
}
