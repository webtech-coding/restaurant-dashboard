import { AppShell, Avatar, Burger, Group, Menu, NavLink, Text, UnstyledButton } from '@mantine/core'
import { useDisclosure } from '@mantine/hooks'
import {
  IconBell,
  IconChevronDown,
  IconLayoutDashboard,
  IconLogout,
  IconMenu,
} from '@tabler/icons-react'
import { useDispatch, useSelector } from 'react-redux'
import { Link, Outlet, useLocation } from 'react-router'
import { selectCurrentUser, signOut } from '../redux/slices/auth.slice'
import { PATHS } from '../routes/paths'

// Add new sidebar pages here (and their route in routes/router.jsx).
const NAV_ITEMS = [
  { label: 'Dashboard', path: PATHS.DASHBOARD, icon: IconLayoutDashboard },
  { label: 'Menus', path: PATHS.MENUS, icon: IconMenu },
  { label: 'Orders', path: PATHS.ORDERS, icon: IconBell },
]

export function DashboardLayout() {
  const [opened, { toggle, close }] = useDisclosure()
  const user = useSelector(selectCurrentUser)
  const dispatch = useDispatch()
  const { pathname } = useLocation()

  return (
    <AppShell
      header={{ height: 60 }}
      navbar={{ width: 250, breakpoint: 'sm', collapsed: { mobile: !opened } }}
      padding="md"
    >
      <AppShell.Header>
        <Group h="100%" px="md" justify="space-between">
          <Group>
            <Burger opened={opened} onClick={toggle} hiddenFrom="sm" size="sm" />
            <Text fw={700}>Restaurant Dashboard</Text>
          </Group>

          <Menu position="bottom-end" width={200}>
            <Menu.Target>
              <UnstyledButton>
                <Group gap="xs">
                  <Avatar color="orange" radius="xl" size="sm">
                    {user?.name?.[0]?.toUpperCase()}
                  </Avatar>
                  <Text size="sm" visibleFrom="xs">
                    {user?.name}
                  </Text>
                  <IconChevronDown size={14} />
                </Group>
              </UnstyledButton>
            </Menu.Target>
            <Menu.Dropdown>
              <Menu.Label>{user?.email}</Menu.Label>
              <Menu.Item
                color="red"
                leftSection={<IconLogout size={16} />}
                onClick={() => dispatch(signOut())}
              >
                Sign out
              </Menu.Item>
            </Menu.Dropdown>
          </Menu>
        </Group>
      </AppShell.Header>

      <AppShell.Navbar p="md">
        {NAV_ITEMS.map(({ label, path, icon: Icon }) => (
          <NavLink
            key={path}
            component={Link}
            to={path}
            label={label}
            leftSection={<Icon size={18} />}
            active={pathname === path}
            onClick={close}
          />
        ))}
      </AppShell.Navbar>

      <AppShell.Main>
        <Outlet />
      </AppShell.Main>
    </AppShell>
  )
}
