import type { CompleteMarketplaceListingRequest } from '@/api/types'

export interface CompleteListingFormValues {
  buyerFullName: string
  buyerPersonalId: string
  buyerPhone: string
  buyerAddress: string
  notes: string
}

export type CompleteListingFormErrors = Partial<Record<keyof CompleteListingFormValues, string>>

export const emptyCompleteListing = (): CompleteListingFormValues => ({
  buyerFullName: '',
  buyerPersonalId: '',
  buyerPhone: '',
  buyerAddress: '',
  notes: '',
})

/** Values are keys under `validation.` in the translations. */
export function validateCompleteListing(form: CompleteListingFormValues): CompleteListingFormErrors {
  const errors: CompleteListingFormErrors = {
    buyerFullName: !form.buyerFullName.trim()
      ? 'required'
      : form.buyerFullName.trim().length > 100
        ? 'max100'
        : undefined,
    buyerPersonalId: !/^\d{11}$/.test(form.buyerPersonalId.trim()) ? 'personalId11' : undefined,
    buyerPhone:
      form.buyerPhone.trim() && !/^\+?[0-9\s\-()]{7,20}$/.test(form.buyerPhone.trim())
        ? 'contactPhone'
        : undefined,
    buyerAddress: form.buyerAddress.trim().length > 300 ? 'max300' : undefined,
    notes: form.notes.trim().length > 500 ? 'max500' : undefined,
  }
  for (const key of Object.keys(errors) as (keyof CompleteListingFormValues)[]) {
    if (!errors[key]) delete errors[key]
  }
  return errors
}

export function toCompleteListingRequest(form: CompleteListingFormValues): CompleteMarketplaceListingRequest {
  return {
    buyerUserId: null,
    buyerFullName: form.buyerFullName.trim(),
    buyerPersonalId: form.buyerPersonalId.trim(),
    buyerPhone: form.buyerPhone.trim() || null,
    buyerAddress: form.buyerAddress.trim() || null,
    transferredAt: null,
    notes: form.notes.trim() || null,
  }
}
