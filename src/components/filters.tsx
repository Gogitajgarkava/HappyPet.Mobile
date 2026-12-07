import { useEffect, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { StyleSheet, View } from 'react-native'
import type { PetSpecies } from '@/api/types'
import { ChipRow, SearchBar } from './controls'

type SpeciesFilter = PetSpecies | 'all'

/** Search text and species choice shared by the adoption and market tabs. */
export function useListingFilters() {
  const [search, setSearch] = useState('')
  const [applied, setApplied] = useState('')
  const [species, setSpecies] = useState<SpeciesFilter>('all')

  // Wait for a pause in typing before asking the server.
  useEffect(() => {
    const timer = setTimeout(() => setApplied(search.trim()), 400)
    return () => clearTimeout(timer)
  }, [search])

  return {
    search,
    setSearch,
    species,
    setSpecies,
    params: { search: applied, species: species === 'all' ? '' : species },
    active: Boolean(applied) || species !== 'all',
    clear: () => {
      setSearch('')
      setApplied('')
      setSpecies('all')
    },
  }
}

export function FilterBar({
  filters,
  children,
}: {
  filters: ReturnType<typeof useListingFilters>
  children?: ReactNode
}) {
  const { t } = useTranslation()
  return (
    <View style={styles.bar}>
      <SearchBar value={filters.search} onChange={filters.setSearch} />
      <ChipRow<SpeciesFilter>
        value={filters.species}
        onChange={filters.setSpecies}
        options={[
          { value: 'all', label: t('all') },
          { value: 'Dog', label: t('species.Dog') },
          { value: 'Cat', label: t('species.Cat') },
          { value: 'Other', label: t('species.Other') },
        ]}
      />
      {children}
    </View>
  )
}

const styles = StyleSheet.create({
  bar: { gap: 8, paddingTop: 12 },
})
