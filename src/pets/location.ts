import * as Location from 'expo-location'
import { Platform } from 'react-native'

const TIMEOUT_MS = 15_000
const RECENT_MS = 5 * 60_000

/** expo-location has no timeout of its own; indoors a fix can take for ever. */
function withTimeout<T>(promise: Promise<T>, ms = TIMEOUT_MS) {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('timeout')), ms)
    promise.then(resolve, reject).finally(() => clearTimeout(timer))
  })
}

export type PositionResult =
  | { latitude: number; longitude: number }
  | { failure: 'denied' | 'disabled' | 'unavailable' }

/** Asks for the permission while the app is open (never in the background), then reads the position. */
export async function currentPosition(): Promise<PositionResult> {
  try {
    const permission = await Location.requestForegroundPermissionsAsync()
    if (!permission.granted) return { failure: 'denied' }
    if (Platform.OS !== 'web' && !(await Location.hasServicesEnabledAsync())) return { failure: 'disabled' }

    const position = await withTimeout(
      Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced }),
    ).catch(() => Location.getLastKnownPositionAsync({ maxAge: RECENT_MS }))
    if (!position) return { failure: 'unavailable' }
    return { latitude: position.coords.latitude, longitude: position.coords.longitude }
  } catch {
    return { failure: 'unavailable' }
  }
}

/** A readable address for a position, or '' where the device cannot tell (the browser cannot). */
export async function addressAt(position: { latitude: number; longitude: number }) {
  try {
    const [place] = await withTimeout(Location.reverseGeocodeAsync(position), 8_000)
    if (!place) return ''
    const street = [place.street, place.streetNumber].filter(Boolean).join(' ')
    return (place.formattedAddress ?? [street, place.district, place.city].filter(Boolean).join(', ')).slice(0, 300)
  } catch {
    return ''
  }
}
