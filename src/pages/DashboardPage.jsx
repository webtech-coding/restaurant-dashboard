import { Alert, Badge, Card, Group, Loader, SimpleGrid, Stack, Text, Title } from '@mantine/core'
import { useEffect, useState } from 'react'
import { useSelector } from 'react-redux'
import { restaurantApi } from '../api/restaurant.api'
import { selectCurrentUser } from '../redux/slices/auth.slice'

export function DashboardPage() {
  const user = useSelector(selectCurrentUser)
  const [restaurants, setRestaurants] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    let ignore = false
    restaurantApi
      .getMine()
      .then((data) => !ignore && setRestaurants(data))
      .catch((err) => !ignore && setError(err.message))
    return () => {
      ignore = true
    }
  }, [])

  return (
    <Stack>
      <div>
        <Title order={2}>Welcome, {user?.name}</Title>
        <Text c="dimmed">Here are your restaurants.</Text>
      </div>

      {error && <Alert color="red">{error}</Alert>}
      {!restaurants && !error && <Loader />}
      {restaurants?.length === 0 && <Text>You don&apos;t have any restaurants yet.</Text>}

      <SimpleGrid cols={{ base: 1, sm: 2, lg: 3 }}>
        {restaurants?.map((restaurant) => (
          <Card key={restaurant.id ?? restaurant.slug} withBorder>
            <Text fw={600}>{restaurant.name}</Text>
            {restaurant.description && (
              <Text size="sm" c="dimmed" lineClamp={2}>
                {restaurant.description}
              </Text>
            )}
            {restaurant.cuisines?.length > 0 && (
              <Group gap={4} mt="sm">
                {restaurant.cuisines.map((cuisine) => (
                  <Badge key={cuisine} variant="light">
                    {cuisine}
                  </Badge>
                ))}
              </Group>
            )}
          </Card>
        ))}
      </SimpleGrid>
    </Stack>
  )
}
