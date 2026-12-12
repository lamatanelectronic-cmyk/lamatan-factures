import { describe, expect, it } from 'vitest'
import { calculateTotals, itemTotal } from './calculations'

describe('invoice calculations', () => {
  it('calculates line totals with integer FCFA rounding', () => {
    expect(itemTotal(3, 1250)).toBe(3750)
    expect(itemTotal(1.5, 3333)).toBe(5000)
  })

  it('calculates subtotal, discount, paid and balance', () => {
    expect(calculateTotals({
      items: [
        { id: '1', description: 'A', reference: '', quantity: 2, unitPrice: 5000 },
        { id: '2', description: 'B', reference: '', quantity: 1, unitPrice: 2750 },
      ],
      discount: 750,
      amountPaid: 5000,
    })).toEqual({ quantity: 3, subtotal: 12750, discount: 750, total: 12000, amountPaid: 5000, balance: 7000 })
  })

  it('never produces a negative balance or discount', () => {
    expect(calculateTotals({
      items: [{ id: '1', description: 'A', reference: '', quantity: 1, unitPrice: 1000 }],
      discount: -100,
      amountPaid: 2000,
    })).toEqual({ quantity: 1, subtotal: 1000, discount: 0, total: 1000, amountPaid: 2000, balance: 0 })
  })
})
