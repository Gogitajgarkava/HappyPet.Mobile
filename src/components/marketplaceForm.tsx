import { useMutation } from '@tanstack/react-query'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { MarketplaceListing, MarketplaceListingRequest } from '@/api/types'
import { errorMessage } from '@/i18n'
import {
  MARKETPLACE_LIMITS,
  marketplaceFormValues,
  toMarketplaceRequest,
  validateMarketplace,
  type MarketplaceFormValues,
} from '@/marketplace/form'
import { serverFieldErrors } from '@/pets/errors'
import { ChoiceField } from './controls'
import { Field, FormScreen, Notice } from './form'
import { MarketplacePhotos } from './marketplacePhotos'
import { Button } from './ui'
import { useSubmitOnce } from './useSubmitOnce'

const FIELDS = Object.keys(marketplaceFormValues()) as (keyof MarketplaceFormValues)[]

/** Used both to create a listing and to change one. */
export function MarketplaceForm({
  listing,
  onSave,
}: {
  listing?: MarketplaceListing
  onSave: (request: MarketplaceListingRequest) => Promise<void>
}) {
  const { t } = useTranslation()
  const [form, setForm] = useState(() => marketplaceFormValues(listing))
  const [invalid, setInvalid] = useState<ReturnType<typeof validateMarketplace>>({})
  const save = useMutation({ mutationFn: onSave })
  const once = useSubmitOnce()

  const set = <K extends keyof MarketplaceFormValues>(key: K, value: MarketplaceFormValues[K]) =>
    setForm((current) => ({ ...current, [key]: value }))

  function submit() {
    const found = validateMarketplace(form)
    setInvalid(found)
    save.reset()
    if (Object.keys(found).length === 0) once(() => save.mutateAsync(toMarketplaceRequest(form, listing)))
  }

  const server = serverFieldErrors(save.error, FIELDS)
  const error = (key: keyof MarketplaceFormValues) => (invalid[key] ? t(`validation.${invalid[key]}`) : server[key])

  const text = (
    key: keyof typeof MARKETPLACE_LIMITS,
    label: string,
    props: {
      keyboardType?: 'default' | 'number-pad' | 'decimal-pad' | 'phone-pad'
      multiline?: boolean
    } = {},
  ) => (
    <Field
      label={label}
      value={form[key]}
      onChangeText={(value) => set(key, value)}
      maxLength={MARKETPLACE_LIMITS[key]}
      error={error(key)}
      autoCorrect={key !== 'microchipNumber' && key !== 'contactPhone'}
      {...props}
    />
  )

  return (
    <FormScreen
      title={t(listing ? 'marketplace.editTitle' : 'marketplace.newTitle')}
      subtitle={t(listing ? 'marketplace.editSubtitle' : 'marketplace.newSubtitle')}
    >
      {text('petName', t('marketplace.petName'))}
      <ChoiceField
        label={t('petForm.species')}
        value={form.species}
        onChange={(value) => set('species', value)}
        options={(['Dog', 'Cat', 'Other'] as const).map((value) => ({ value, label: t(`species.${value}`) }))}
        error={error('species')}
      />
      {text('breed', t('petForm.breed'))}
      <ChoiceField
        label={t('pet.gender')}
        value={form.gender}
        onChange={(value) => set('gender', value)}
        options={(['Male', 'Female', 'Neutered', 'Spayed'] as const).map((value) => ({
          value,
          label: t(`gender.${value}`),
        }))}
        error={error('gender')}
      />
      <Field
        label={t('marketplace.birthDate')}
        value={form.birthDate}
        onChangeText={(value) => set('birthDate', value)}
        keyboardType="numbers-and-punctuation"
        placeholder="31.01.2024"
        maxLength={10}
        error={error('birthDate')}
      />
      {text('color', t('pet.color'))}
      <ChoiceField
        label={t('pet.size')}
        value={form.size}
        onChange={(value) => set('size', value)}
        options={[
          { value: '', label: t('petForm.notSpecified') },
          ...(['Small', 'Medium', 'Large'] as const).map((value) => ({ value, label: t(`size.${value}`) })),
        ]}
        error={error('size')}
      />
      <ChoiceField
        label={t('pet.sterilized')}
        value={form.isSterilized ? 'yes' : 'no'}
        onChange={(value) => set('isSterilized', value === 'yes')}
        options={[
          { value: 'yes', label: t('pet.yes') },
          { value: 'no', label: t('pet.no') },
        ]}
      />
      <ChoiceField
        label={t('listing.vaccinated')}
        value={form.isVaccinated ? 'yes' : 'no'}
        onChange={(value) => set('isVaccinated', value === 'yes')}
        options={[
          { value: 'yes', label: t('pet.yes') },
          { value: 'no', label: t('pet.no') },
        ]}
      />
      {text('microchipNumber', t('petForm.microchipNumber'), { keyboardType: 'number-pad' })}
      <ChoiceField
        label={t('marketplace.kind')}
        value={form.listingType}
        onChange={(value) => {
          set('listingType', value)
          if (value === 'Giveaway') set('price', '')
        }}
        options={[
          { value: 'Sale', label: t('listing.sale') },
          { value: 'Giveaway', label: t('listing.free') },
        ]}
        error={error('listingType')}
      />
      {form.listingType === 'Sale' && text('price', t('marketplace.price'), { keyboardType: 'decimal-pad' })}
      {text('city', t('marketplace.city'))}
      {text('contactPhone', t('marketplace.contactPhone'), { keyboardType: 'phone-pad' })}
      {text('description', t('marketplace.description'), { multiline: true })}
      {Object.keys(invalid).length > 0 && <Notice tone="danger" text={t('register.fix')} />}
      {save.isError && (
        <Notice tone="danger" text={Object.keys(server).length ? t('register.fix') : errorMessage(save.error)} />
      )}
      <Button title={t('save')} onPress={submit} busy={save.isPending} />
      {listing ? <MarketplacePhotos listingId={String(listing.id)} photos={listing.photos} /> : null}
    </FormScreen>
  )
}
