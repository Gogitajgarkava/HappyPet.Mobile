import type { ListingStatus, MarketplaceListing } from '@/api/types'

/**
 * The server only rewrites "Active" to "Expired" when someone next changes the
 * listing, so the expiry date has to be checked here too.
 */
export function listingStatus(
  listing: Pick<MarketplaceListing, 'status' | 'expiresAt'>,
  now = new Date(),
): ListingStatus {
  return listing.status === 'Active' && new Date(listing.expiresAt) <= now ? 'Expired' : listing.status
}
