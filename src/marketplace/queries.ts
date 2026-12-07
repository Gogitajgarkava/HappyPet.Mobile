import type { QueryClient } from '@tanstack/react-query'

/** Everything that shows a listing: its page, the edit form and the public lists. */
export const refreshListing = (queryClient: QueryClient, id: number | string) =>
  Promise.all(
    [['listing', String(id)], ['marketplace'], ['public']].map((queryKey) =>
      queryClient.invalidateQueries({ queryKey }),
    ),
  )
