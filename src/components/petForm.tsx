import { useMutation } from '@tanstack/react-query'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ApiError } from '@/api/client'
import type { Pet, PetRequest } from '@/api/types'
import { errorMessage } from '@/i18n'
import { serverFieldErrors } from '@/pets/errors'
import { PET_LIMITS, petFormValues, toPetRequest, validatePet, type PetFormValues } from '@/pets/petForm'
import { ChoiceField } from './controls'
import { Field, FormScreen, Notice } from './form'
import { Button } from './ui'
import { useSubmitOnce } from './useSubmitOnce'

const FIELDS = Object.keys(petFormValues()) as (keyof PetFormValues)[]
const MICROCHIP_CODES = /^(MICROCHIP_|AIRS_)/

/** Used both to add a pet and to edit one. */
export function PetForm({ pet, onSave }: { pet?: Pet; onSave: (request: PetRequest) => Promise<void> }) {
  const { t } = useTranslation()
  const [form, setForm] = useState(() => petFormValues(pet))
  const [invalid, setInvalid] = useState<ReturnType<typeof validatePet>>({})
  const save = useMutation({ mutationFn: onSave })
  const once = useSubmitOnce()

  const set = <K extends keyof PetFormValues>(key: K, value: PetFormValues[K]) =>
    setForm((current) => ({ ...current, [key]: value }))

  function submit() {
    const found = validatePet(form, pet)
    setInvalid(found)
    if (Object.keys(found).length > 0) return save.reset()
    once(() => save.mutateAsync(toPetRequest(form, pet)))
  }

  const server = serverFieldErrors(save.error, FIELDS)
  // Registry and duplicate-number refusals belong to the microchip field.
  if (save.error instanceof ApiError && MICROCHIP_CODES.test(save.error.code)) {
    server.microchipNumber = errorMessage(save.error)
  }
  const error = (key: keyof PetFormValues) => (invalid[key] ? t(`validation.${invalid[key]}`) : server[key])

  const text = (key: keyof typeof PET_LIMITS, label: string) => (
    <Field
      label={label}
      value={form[key]}
      onChangeText={(value) => set(key, value)}
      maxLength={PET_LIMITS[key]}
      error={error(key)}
      multiline={key === 'distinguishingMarks'}
      autoCorrect={key !== 'microchipNumber'}
    />
  )
  const date = (key: 'birthDate' | 'sterilizedAt') => (
    <Field
      label={t(`petForm.${key}`)}
      value={form[key]}
      onChangeText={(value) => set(key, value)}
      keyboardType="numbers-and-punctuation"
      placeholder="31.01.2024"
      maxLength={10}
      error={error(key)}
    />
  )

  return (
    <FormScreen
      title={t(pet ? 'petForm.editTitle' : 'petForm.addTitle')}
      subtitle={t(pet ? 'petForm.editSubtitle' : 'petForm.addSubtitle')}
    >
      {text('name', t('petForm.name'))}
      <ChoiceField
        label={t('petForm.species')}
        value={form.species}
        onChange={(value) => set('species', value)}
        options={(['Dog', 'Cat', 'Other'] as const).map((value) => ({ value, label: t(`species.${value}`) }))}
        error={error('species')}
      />
      {text('breed', t('petForm.breed'))}
      {text('microchipNumber', t('petForm.microchipNumber'))}
      <Notice tone="muted" text={t('petForm.microchipHint')} />
      {date('birthDate')}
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
      {text('color', t('pet.color'))}
      {text('distinguishingMarks', t('pet.marks'))}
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
      {form.isSterilized && date('sterilizedAt')}
      {Object.keys(invalid).length > 0 && <Notice tone="danger" text={t('register.fix')} />}
      {save.isError && (
        <Notice tone="danger" text={Object.keys(server).length ? t('register.fix') : errorMessage(save.error)} />
      )}
      <Button title={t('save')} onPress={submit} busy={save.isPending} />
    </FormScreen>
  )
}
