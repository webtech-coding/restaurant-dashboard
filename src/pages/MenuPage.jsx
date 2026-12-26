import {
  Alert,
  Box,
  Button,
  Center,
  Grid,
  Group,
  Loader,
  Paper,
  Stack,
  Switch,
  Tabs,
  Text,
  TextInput,
  Title,
} from '@mantine/core'
import { IconSearch } from '@tabler/icons-react'
import { useEffect, useMemo, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { fetchedRestaurantMenu } from '../redux/actions/restaurant.actions'

const ALL = 'all'
const SOLD_OUT = 'sold-out'

// Prices come from core-api as integers in minor units (25000 = Rs 250)
const formatPrice = (minor) =>
  `Rs ${(minor / 100).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`

const matchesSearch = (item, query) =>
  !query ||
  item.name.toLowerCase().includes(query) ||
  item.description?.toLowerCase().includes(query)

function TabLabel({ label, count }) {
  return (
    <Group gap={6} wrap="nowrap">
      <span>{label}</span>
      <Text span size="sm" c="dimmed">
        {count}
      </Text>
    </Group>
  )
}

function MenuItemRow({ item, isFirst }) {
  const soldOut = !item.isAvailable

  return (
    <Group
      justify="space-between"
      wrap="nowrap"
      px="lg"
      py="md"
      style={{ borderTop: isFirst ? undefined : '1px solid var(--mantine-color-gray-2)' }}
    >
      <Box style={{ flex: 1, minWidth: 0 }} opacity={soldOut ? 0.6 : 1}>
        <Text fw={500}>{item.name}</Text>
        {item.description && (
          <Text size="sm" c="dimmed">
            {item.description}
          </Text>
        )}
      </Box>

      <Group gap="xl" wrap="nowrap">
        <Text fw={500} ta="right" miw={80} opacity={soldOut ? 0.6 : 1}>
          {formatPrice(item.price)}
        </Text>
        <Group gap="xs" wrap="nowrap" justify="flex-end" miw={110}>
          {soldOut && (
            <Text size="sm" c="dimmed">
              Sold out
            </Text>
          )}
          {/* TODO: dispatch an update once core-api has an endpoint to change availability */}
          <Switch
            color="dark"
            size="md"
            checked={item.isAvailable}
            onChange={() => {}}
            aria-label={`${item.name} available`}
          />
        </Group>
      </Group>
    </Group>
  )
}

const MenuPage = () => {
  const dispatch = useDispatch()
  const { data: menu, isFetching, error } = useSelector((state) => state.restaurant.menu)
  const [activeTab, setActiveTab] = useState(ALL)
  const [search, setSearch] = useState('')

  useEffect(() => {
    dispatch(fetchedRestaurantMenu())
  }, [dispatch])

  const allItems = useMemo(() => menu.flatMap((group) => group.items), [menu])
  const soldOutCount = allItems.filter((item) => !item.isAvailable).length

  // Apply the tab and the search, and drop categories left with no items
  const visibleGroups = useMemo(() => {
    const query = search.trim().toLowerCase()
    return menu
      .filter(
        (group) => activeTab === ALL || activeTab === SOLD_OUT || group.category === activeTab,
      )
      .map((group) => ({
        ...group,
        items: group.items.filter(
          (item) => (activeTab !== SOLD_OUT || !item.isAvailable) && matchesSearch(item, query),
        ),
      }))
      .filter((group) => group.items.length > 0)
  }, [menu, activeTab, search])

  return (
    <Stack gap="lg">
      <Group justify="space-between">
        <Title order={1}>Menu</Title>
        {/* TODO: open the "add item" form once core-api has a create endpoint */}
        <Button color="dark">Add item</Button>
      </Group>

      <Group justify="space-between" align="flex-end" wrap="wrap">
        <Tabs value={activeTab} onChange={setActiveTab} color="dark">
          <Tabs.List style={{ '--tab-border-color': 'transparent' }}>
            <Tabs.Tab value={ALL}>
              <TabLabel label="All" count={allItems.length} />
            </Tabs.Tab>
            {menu.map((group) => (
              <Tabs.Tab key={group.category} value={group.category}>
                <TabLabel label={group.category} count={group.items.length} />
              </Tabs.Tab>
            ))}
            <Tabs.Tab value={SOLD_OUT}>
              <TabLabel label="Sold out" count={soldOutCount} />
            </Tabs.Tab>
          </Tabs.List>
        </Tabs>

        <TextInput
          placeholder="Search"
          leftSection={<IconSearch size={16} />}
          value={search}
          onChange={(event) => setSearch(event.currentTarget.value)}
          w={{ base: '100%', sm: 300 }}
        />
      </Group>

      {error && <Alert color="red">Could not load the menu. Please try again.</Alert>}

      {isFetching && (
        <Center py="xl">
          <Loader />
        </Center>
      )}

      {!isFetching && !error && visibleGroups.length === 0 && (
        <Text c="dimmed" ta="center" py="xl">
          {allItems.length === 0 ? 'No menu items yet.' : 'No items match your filters.'}
        </Text>
      )}

      <Stack gap="xl">
        {visibleGroups.map((group) => (
          <Grid key={group.category} gutter="lg">
            <Grid.Col span={{ base: 12, md: 3 }}>
              <Title order={3} fw={500} pt="md">
                {group.category}
              </Title>
            </Grid.Col>
            <Grid.Col span={{ base: 12, md: 9 }}>
              <Paper radius="md" withBorder>
                {group.items.map((item, index) => (
                  <MenuItemRow key={item.id} item={item} isFirst={index === 0} />
                ))}
              </Paper>
            </Grid.Col>
          </Grid>
        ))}
      </Stack>
    </Stack>
  )
}

export default MenuPage
