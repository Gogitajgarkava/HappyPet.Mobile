import Ionicons from '@expo/vector-icons/Ionicons'
import { useTranslation } from 'react-i18next'
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native'
import { radius } from '@/theme'
import { useTheme, type IconName } from './ui'

export interface Option<T extends string> {
  value: T
  label: string
  icon?: IconName
}

function Chip<T extends string>({
  option,
  selected,
  onPress,
  grow,
  accessibilityLabel,
}: {
  option: Option<T>
  selected: boolean
  onPress: () => void
  grow?: boolean
  accessibilityLabel?: string
}) {
  const theme = useTheme()
  const color = selected ? theme.onBrandSubtle : theme.muted
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ selected, checked: selected }}
      onPress={onPress}
      style={[
        styles.chip,
        grow && styles.grow,
        {
          backgroundColor: selected ? theme.brandSubtle : theme.surface,
          borderColor: selected ? theme.brand : theme.line,
        },
      ]}
    >
      {option.icon && <Ionicons name={option.icon} size={18} color={color} />}
      <Text style={{ color, fontWeight: selected ? '700' : '500' }}>{option.label}</Text>
    </Pressable>
  )
}

/** Equal-width choice, used on the settings screen. */
export function Segmented<T extends string>({
  value,
  options,
  onChange,
}: {
  value: T
  options: Option<T>[]
  onChange: (value: T) => void
}) {
  return (
    <View accessibilityRole="radiogroup" style={styles.segmented}>
      {options.map((option) => (
        <Chip
          key={option.value}
          option={option}
          selected={option.value === value}
          onPress={() => onChange(option.value)}
          grow
        />
      ))}
    </View>
  )
}

/** A labelled choice in a form. Options wrap, so long words still fit. */
export function ChoiceField<T extends string>({
  label,
  value,
  options,
  onChange,
  error,
}: {
  label: string
  value: T
  options: Option<T>[]
  onChange: (value: T) => void
  error?: string
}) {
  const theme = useTheme()
  return (
    <View style={styles.choice}>
      <Text style={{ color: theme.muted }}>{label}</Text>
      <View accessibilityRole="radiogroup" accessibilityLabel={label} style={styles.wrap}>
        {options.map((option) => (
          <Chip
            key={option.value}
            option={option}
            selected={option.value === value}
            onPress={() => onChange(option.value)}
            accessibilityLabel={`${label}: ${option.label}`}
          />
        ))}
      </View>
      {error ? <Text style={{ color: theme.danger }}>{error}</Text> : null}
    </View>
  )
}

/** Horizontally scrolling filter chips. */
export function ChipRow<T extends string>({
  value,
  options,
  onChange,
}: {
  value: T
  options: Option<T>[]
  onChange: (value: T) => void
}) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.scroll}
      contentContainerStyle={styles.row}
      keyboardShouldPersistTaps="handled"
    >
      {options.map((option) => (
        <Chip key={option.value} option={option} selected={option.value === value} onPress={() => onChange(option.value)} />
      ))}
    </ScrollView>
  )
}

export function SearchBar({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const { t } = useTranslation()
  const theme = useTheme()
  return (
    <View style={[styles.search, { backgroundColor: theme.surface, borderColor: theme.line }]}>
      <Ionicons name="search" size={20} color={theme.muted} />
      <TextInput
        accessibilityLabel={t('search')}
        placeholder={t('search')}
        placeholderTextColor={theme.muted}
        value={value}
        onChangeText={onChange}
        autoCorrect={false}
        returnKeyType="search"
        style={[styles.input, { color: theme.fg }]}
      />
      {value ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('clear')}
          onPress={() => onChange('')}
          style={styles.clear}
        >
          <Ionicons name="close-circle" size={20} color={theme.muted} />
        </Pressable>
      ) : null}
    </View>
  )
}

const styles = StyleSheet.create({
  segmented: { flexDirection: 'row', gap: 8 },
  choice: { gap: 4 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  scroll: { flexGrow: 0 },
  row: { paddingHorizontal: 16, gap: 8 },
  chip: {
    minHeight: 44,
    flexDirection: 'row',
    gap: 6,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    borderWidth: 1,
    borderRadius: 12,
  },
  grow: { flex: 1, paddingHorizontal: 6 },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginHorizontal: 16,
    paddingLeft: 14,
    borderWidth: 1,
    borderRadius: radius.control,
  },
  input: { flex: 1, minHeight: 48, fontSize: 16 },
  clear: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
})
