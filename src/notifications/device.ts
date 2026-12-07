// Local notifications only. Remote push needs a way to register the device with
// the API, which it does not have.
import * as Notifications from 'expo-notifications'
import { Platform } from 'react-native'
import { diffNotifications, type PlannedNotification } from './plan'

const CHANNEL = 'vaccinations'

/** The browser preview cannot schedule notifications. */
export const supported = Platform.OS !== 'web'

if (supported) {
  // Without a handler nothing is shown while the app is open.
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  })
}

export type Permission = 'granted' | 'denied' | 'undetermined'

function toPermission(response: Notifications.NotificationPermissionsStatus): Permission {
  // eslint-disable-next-line import/namespace -- the resolver reads "*.types" as a file extension
  if (response.granted || response.ios?.status === Notifications.IosAuthorizationStatus.PROVISIONAL) return 'granted'
  return response.status === 'undetermined' || response.canAskAgain ? 'undetermined' : 'denied'
}

export const readPermission = async () => toPermission(await Notifications.getPermissionsAsync())

async function createChannel(name: string) {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(CHANNEL, {
      name,
      // eslint-disable-next-line import/namespace -- the resolver reads "*.types" as a file extension
      importance: Notifications.AndroidImportance.DEFAULT,
    })
  }
}

export async function requestPermission(channelName: string): Promise<Permission> {
  // Android 13 shows its prompt only once a channel exists.
  await createChannel(channelName)
  const response = await Notifications.requestPermissionsAsync()
  // A refusal just now counts as denied, even if the system would let us ask again.
  return toPermission(response) === 'granted' ? 'granted' : 'denied'
}

let queue: Promise<unknown> = Promise.resolve()

/**
 * Makes the phone's scheduled notifications match `planned`. Runs one at a time,
 * so two quick changes cannot schedule the same reminder twice.
 * Resolves to the dates now scheduled, soonest first.
 */
export function syncNotifications(planned: PlannedNotification[], channelName: string) {
  const run = async () => {
    if (!supported) return []
    if (planned.length) await createChannel(channelName)
    const existing = await Notifications.getAllScheduledNotificationsAsync()
    const { cancel, schedule } = diffNotifications(
      existing.map(({ identifier, content }) => ({ identifier, signature: content.data?.signature })),
      planned,
    )
    for (const identifier of cancel) await Notifications.cancelScheduledNotificationAsync(identifier)
    for (const { identifier, at, title, body, signature } of schedule) {
      await Notifications.scheduleNotificationAsync({
        identifier,
        content: { title, body, data: { signature } },
        trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: at, channelId: CHANNEL },
      })
    }
    return planned.map((item) => item.at)
  }
  const result = queue.then(run, run)
  queue = result.catch(() => undefined)
  return result
}
