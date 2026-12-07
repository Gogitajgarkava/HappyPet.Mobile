import type { QueryClient } from '@tanstack/react-query'

/** Everything that can show a pet: its own page and records, "My pets" and the public lists. */
export const refreshPet = (queryClient: QueryClient, id: string) =>
  Promise.all([['pet', id], ['pets'], ['public']].map((queryKey) => queryClient.invalidateQueries({ queryKey })))
