const units = ['zéro', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf']
const teens = ['dix', 'onze', 'douze', 'treize', 'quatorze', 'quinze', 'seize', 'dix-sept', 'dix-huit', 'dix-neuf']
const tens = ['', 'dix', 'vingt', 'trente', 'quarante', 'cinquante', 'soixante', 'soixante', 'quatre-vingt', 'quatre-vingt']

const underThousand = (value: number): string => {
  if (value < 10) return units[value]
  if (value < 20) return teens[value - 10]
  if (value < 100) {
    const ten = Math.floor(value / 10)
    const unit = value % 10
    if (ten === 7 || ten === 9) {
      const base = ten === 7 ? 60 : 80
      const remainder = value - base
      if (remainder === 11 && ten === 7) return 'soixante et onze'
      return `${tens[ten]}-${teens[remainder - 10]}`
    }
    if (unit === 0) return ten === 8 ? `${tens[ten]}s` : tens[ten]
    return `${tens[ten]}-${unit === 1 ? 'et-un' : units[unit]}`
  }

  const hundred = Math.floor(value / 100)
  const remainder = value % 100
  const prefix = hundred === 1 ? 'cent' : `${units[hundred]} cent`
  const suffix = remainder ? ` ${underThousand(remainder)}` : hundred > 1 ? 's' : ''
  return `${prefix}${suffix}`
}

export const numberToFrench = (value: number): string => {
  const integer = Math.max(0, Math.round(Number(value) || 0))
  if (integer === 0) return 'zéro'

  const groups = [
    { value: 1_000_000_000, singular: 'milliard', plural: 'milliards' },
    { value: 1_000_000, singular: 'million', plural: 'millions' },
    { value: 1_000, singular: 'mille', plural: 'mille' },
  ]

  let remaining = integer
  const parts: string[] = []
  for (const group of groups) {
    const count = Math.floor(remaining / group.value)
    if (!count) continue
    const prefix = group.value === 1_000 && count === 1 ? '' : underThousand(count)
    parts.push(`${prefix}${prefix ? ' ' : ''}${count === 1 ? group.singular : group.plural}`.trim())
    remaining %= group.value
  }
  if (remaining) parts.push(underThousand(remaining))
  return parts.join(' ')
}

export const amountInWords = (value: number) =>
  `${numberToFrench(value)} franc${Math.round(value) === 1 ? '' : 's'} CFA`
