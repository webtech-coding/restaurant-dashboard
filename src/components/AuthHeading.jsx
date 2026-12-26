import { Text, Title } from '@mantine/core'

export const BRAND_NAME = 'One-in-All cuisines'

export function AuthHeading({ subtitle }) {
  return (
    <div>
      <Title order={1} fz={36} fw={500} lts={-0.5} c="#18201c">
        {BRAND_NAME}
      </Title>
      <Text size="sm" c="gray.7" mt={6}>
        {subtitle}
      </Text>
    </div>
  )
}
