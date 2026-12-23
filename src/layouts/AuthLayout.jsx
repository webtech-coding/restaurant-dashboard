import { Center, Container, Paper, Text, Title } from '@mantine/core'
import { Outlet } from 'react-router'

export function AuthLayout() {
  return (
    <Center mih="100vh" bg="gray.0">
      <Container size={420} w="100%" py="xl">
        <Title ta="center" order={2}>
          Restaurant Dashboard
        </Title>
        <Text c="dimmed" size="sm" ta="center" mt={5} mb="lg">
          Manage your restaurant, menu and orders
        </Text>
        <Paper withBorder shadow="sm" p="xl">
          <Outlet />
        </Paper>
      </Container>
    </Center>
  )
}
