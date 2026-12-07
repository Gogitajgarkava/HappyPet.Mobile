import Ionicons from '@expo/vector-icons/Ionicons'
import { useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
} from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useTheme } from './ui'

/** Scrolling page that keeps inputs above the keyboard. */
export function FormScreen({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
  const theme = useTheme()
  const insets = useSafeAreaInsets()
  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: 24 + insets.bottom }]}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={[styles.title, { color: theme.fg }]}>{title}</Text>
        <Text style={{ color: theme.muted }}>{subtitle}</Text>
        {children}
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

export function Field({
  label,
  error,
  secureTextEntry,
  ...input
}: { label: string; error?: string } & TextInputProps) {
  const theme = useTheme()
  const { t } = useTranslation()
  const [revealed, setRevealed] = useState(false)
  return (
    <View style={styles.field}>
      <Text style={{ color: theme.muted }}>{label}</Text>
      <View
        style={[styles.box, { backgroundColor: theme.surface, borderColor: error ? theme.danger : theme.line }]}
      >
        <TextInput
          accessibilityLabel={label}
          accessibilityHint={error}
          placeholderTextColor={theme.muted}
          style={[styles.input, input.multiline && styles.multiline, { color: theme.fg }]}
          secureTextEntry={secureTextEntry && !revealed}
          {...input}
        />
        {secureTextEntry ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t(revealed ? 'hidePassword' : 'showPassword')}
            onPress={() => setRevealed((value) => !value)}
            style={styles.eye}
          >
            <Ionicons name={revealed ? 'eye-off-outline' : 'eye-outline'} size={22} color={theme.muted} />
          </Pressable>
        ) : null}
      </View>
      {error ? <Text style={{ color: theme.danger }}>{error}</Text> : null}
    </View>
  )
}

export function Notice({ tone, text }: { tone: 'danger' | 'success' | 'muted'; text: string }) {
  const theme = useTheme()
  return (
    <Text
      accessibilityRole={tone === 'muted' ? undefined : 'alert'}
      style={{ color: tone === 'danger' ? theme.danger : tone === 'muted' ? theme.muted : theme.brand }}
    >
      {text}
    </Text>
  )
}

export function LinkButton({ title, onPress, disabled }: { title: string; onPress: () => void; disabled?: boolean }) {
  const theme = useTheme()
  return (
    <Pressable accessibilityRole="button" onPress={onPress} disabled={disabled} style={styles.link}>
      <Text style={{ color: disabled ? theme.muted : theme.brand, fontWeight: '700' }}>{title}</Text>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { flexGrow: 1, justifyContent: 'center', padding: 24, gap: 14 },
  title: { fontSize: 28, fontWeight: '800' },
  field: { gap: 4 },
  box: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderRadius: 14 },
  input: { flex: 1, minHeight: 48, paddingHorizontal: 14, fontSize: 16 },
  multiline: { minHeight: 96, paddingTop: 12, textAlignVertical: 'top' },
  eye: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  link: { minHeight: 44, alignItems: 'center', justifyContent: 'center' },
})
