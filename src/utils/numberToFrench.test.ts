import { describe, expect, it } from 'vitest'
import { amountInWords, numberToFrench } from './numberToFrench'

describe('French amount in words', () => {
  it('writes common amounts correctly', () => {
    expect(numberToFrench(0)).toBe('zéro')
    expect(numberToFrench(21)).toBe('vingt-et-un')
    expect(numberToFrench(71)).toBe('soixante et onze')
    expect(numberToFrench(80)).toBe('quatre-vingts')
    expect(numberToFrench(145_000)).toBe('cent quarante-cinq mille')
  })

  it('adds the FCFA currency', () => {
    expect(amountInWords(1)).toBe('un franc CFA')
    expect(amountInWords(2)).toBe('deux francs CFA')
  })
})
