import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput } from 'react-native'
import { useAuth } from '@/auth/AuthContext'
import { Button, useTheme } from '@/components/ui'
import { errorMessage } from '@/i18n'

export default function LoginScreen() {
  const { login } = useAuth()
  const { t } = useTranslation()
  const theme = useTheme()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [failure, setFailure] = useState<{ cause: unknown } | 'required' | null>(null)

  async function submit() {
    if (!email.trim() || !password) return setFailure('required')
    setBusy(true)
    setFailure(null)
    try {
      await login(email.trim(), password)
    } catch (cause) {
      setFailure({ cause })
      setBusy(false)
    }
  }

  const input = [styles.input, { backgroundColor: theme.surface, borderColor: theme.line, color: theme.fg }]

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={[styles.title, { color: theme.fg }]}>{t('login.title')}</Text>
        <Text style={{ color: theme.muted }}>{t('login.subtitle')}</Text>
        <TextInput
          style={input}
          value={email}
          onChangeText={setEmail}
          placeholder={t('login.email')}
          placeholderTextColor={theme.muted}
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="email-address"
          autoComplete="email"
        />
        <TextInput
          style={input}
          value={password}
          onChangeText={setPassword}
          placeholder={t('login.password')}
          placeholderTextColor={theme.muted}
          secureTextEntry
          autoComplete="password"
          onSubmitEditing={submit}
        />
        {failure && (
          <Text accessibilityRole="alert" style={{ color: theme.danger }}>
            {failure === 'required' ? t('login.required') : errorMessage(failure.cause)}
          </Text>
        )}
        <Button title={t('login.submit')} onPress={submit} busy={busy} />
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { flexGrow: 1, justifyContent: 'center', padding: 24, gap: 14 },
  title: { fontSize: 28, fontWeight: '800' },
  input: { borderWidth: 1, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, fontSize: 16 },
})
