import type { QueryClient } from '@tanstack/react-query'

/** Everything that can show a pet: its page and records, "My pets", reminders and the public lists. */
export const refreshPet = (queryClient: QueryClient, id: string) =>
  Promise.all(
    [['pet', id], ['pets'], ['reminders'], ['public']].map((queryKey) => queryClient.invalidateQueries({ queryKey })),
  )
