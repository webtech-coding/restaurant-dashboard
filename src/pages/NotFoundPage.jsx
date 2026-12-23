import { Button, Center, Stack, Text, Title } from '@mantine/core'
import { Link } from 'react-router'
import { PATHS } from '../routes/paths'

export function NotFoundPage() {
  return (
    <Center h="100vh">
      <Stack align="center">
        <Title>404</Title>
        <Text c="dimmed">This page doesn&apos;t exist.</Text>
        <Button component={Link} to={PATHS.DASHBOARD}>
          Go to dashboard
        </Button>
      </Stack>
    </Center>
  )
}
