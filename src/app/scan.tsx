import { CameraView, useCameraPermissions } from 'expo-camera'
import { router } from 'expo-router'
import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { AppState, Linking, Platform, StyleSheet, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Notice } from '@/components/form'
import { Button, EmptyState, Loading, useTheme } from '@/components/ui'
import { parsePetToken } from '@/pets/qr'

/** Reads the QR code on a collar and opens the pet's public profile. */
export default function ScanScreen() {
  const { t } = useTranslation()
  const theme = useTheme()
  const insets = useSafeAreaInsets()
  const [permission, requestPermission, readPermission] = useCameraPermissions()
  // A ref, because the camera reports the same code several times before a re-render.
  const handled = useRef(false)
  const [invalid, setInvalid] = useState(false)
  const [broken, setBroken] = useState(false)

  // Coming back from the system settings may have changed the answer.
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') void readPermission()
    })
    return () => subscription.remove()
  }, [readPermission])

  function onScanned({ data }: { data: string }) {
    if (handled.current) return
    const token = parsePetToken(data)
    if (!token) return setInvalid(true)
    handled.current = true
    router.replace({ pathname: '/p/[token]', params: { token } })
  }

  if (!permission) return <Loading />

  if (!permission.granted) {
    const denied = permission.status === 'denied'
    return (
      <EmptyState
        icon="camera-outline"
        text={t(denied ? 'scan.denied' : 'scan.permission')}
        action={
          <>
            {permission.canAskAgain && <Button title={t('scan.allow')} onPress={() => void requestPermission()} />}
            {denied && Platform.OS !== 'web' && (
              <Button secondary title={t('openSettings')} onPress={() => void Linking.openSettings()} />
            )}
          </>
        }
      />
    )
  }

  if (broken) {
    return (
      <EmptyState
        icon="camera-outline"
        text={t('scan.failed')}
        action={<Button title={t('retry')} onPress={() => setBroken(false)} />}
      />
    )
  }

  return (
    <View style={styles.page}>
      <View accessible accessibilityLabel={t('scan.camera')} style={styles.frame}>
        <CameraView
          style={styles.camera}
          barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
          onBarcodeScanned={onScanned}
          onMountError={() => setBroken(true)}
        />
      </View>
      <View style={[styles.footer, { paddingBottom: 16 + insets.bottom }]}>
        <Text style={[styles.hint, { color: theme.fg }]}>{t('scan.hint')}</Text>
        {invalid && <Notice tone="danger" text={t('scan.invalid')} />}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  frame: { flex: 1, overflow: 'hidden' },
  camera: { flex: 1 },
  footer: { padding: 16, gap: 8 },
  hint: { fontSize: 15, textAlign: 'center' },
})
