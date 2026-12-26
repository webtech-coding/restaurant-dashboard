import { PasswordInput, Text } from '@mantine/core'

// PasswordInput with a text "Show" / "Hide" toggle instead of the eye icon.
export function ShowHidePasswordInput(props) {
  return (
    <PasswordInput
      rightSectionWidth={56}
      visibilityToggleIcon={({ reveal }) => (
        <Text size="xs" c="dimmed">
          {reveal ? 'Hide' : 'Show'}
        </Text>
      )}
      visibilityToggleButtonProps={{ w: 'auto', px: 'xs' }}
      {...props}
    />
  )
}
