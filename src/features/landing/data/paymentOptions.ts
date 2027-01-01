import type { CardToneConfig } from '@/features/landing/components/EtihadPayCard3D'

export interface PaymentOption {
  id:
    | 'apple-pay'
    | 'visa'
    | 'mastercard'
    | 'paypal'
    | 'unionpay'
    | 'jcb'
    | 'cb'
    | 'ideal'
  name: string
  detail: string
  currencies: string
  tone: CardToneConfig
}

export const PAYMENT_OPTIONS: PaymentOption[] = [
  {
    id: 'apple-pay',
    name: 'Apple Pay',
    detail: 'Instant Face ID & Touch ID express checkout across web and iOS.',
    currencies: 'INR · AED · USD · GBP · EUR',
    tone: { bodyHex: '#1B232B', accentHex: '#E5C68D', label: 'Apple Pay' },
  },
  {
    id: 'visa',
    name: 'Visa',
    detail: 'Visa Infinite, Credit & Debit with optional 48-hour fare lock.',
    currencies: '40+ Global Currencies',
    tone: { bodyHex: '#20324B', accentHex: '#D9B878', label: 'Visa Infinite' },
  },
  {
    id: 'mastercard',
    name: 'Mastercard',
    detail: 'World Elite protection plus eligible 0% installment plans.',
    currencies: '40+ Global Currencies',
    tone: { bodyHex: '#2A252B', accentHex: '#E6A85C', label: 'Mastercard' },
  },
  {
    id: 'paypal',
    name: 'PayPal',
    detail: 'One-touch wallet checkout or split Pay-in-4 travel payments.',
    currencies: 'USD · EUR · GBP · AUD',
    tone: { bodyHex: '#1B2D48', accentHex: '#8FB7E8', label: 'PayPal Wallet' },
  },
  {
    id: 'unionpay',
    name: 'UnionPay',
    detail: 'Global UnionPay card and QR settlement with instant e-ticket issue.',
    currencies: 'CNY · AED · INR · USD',
    tone: { bodyHex: '#1F3A4D', accentHex: '#D8B574', label: 'UnionPay' },
  },
  {
    id: 'jcb',
    name: 'JCB',
    detail: 'Seamless multi-currency checkout for Tokyo & APAC departures.',
    currencies: 'JPY · AED · USD · INR',
    tone: { bodyHex: '#1E352F', accentHex: '#D4B67A', label: 'JCB Global' },
  },
  {
    id: 'cb',
    name: 'CB',
    detail: 'Cartes Bancaires direct European clearing for Paris routes.',
    currencies: 'EUR · Multi-Currency',
    tone: { bodyHex: '#1D3849', accentHex: '#9ACCE8', label: 'Cartes Bancaires' },
  },
  {
    id: 'ideal',
    name: 'iDEAL',
    detail: 'Direct bank-to-bank European settlement with zero card surcharge.',
    currencies: 'EUR · Instant SEPA',
    tone: { bodyHex: '#2C2A3B', accentHex: '#E89AB8', label: 'iDEAL' },
  },
]
