import { Alert, Anchor, Button, Stack, Text, TextInput } from '@mantine/core'
import { hasLength, isEmail, useForm } from '@mantine/form'
import { useState } from 'react'
import { useDispatch } from 'react-redux'
import { Link, useLocation } from 'react-router'
import { AuthHeading } from '../components/AuthHeading'
import { ShowHidePasswordInput } from '../components/ShowHidePasswordInput'
import { signIn } from '../redux/slices/auth.slice'
import { PATHS } from '../routes/paths'
import { toFormErrors } from '../utils/formErrors'

const labelProps = { fz: 13, fw: 500, mb: 6 }

export function LoginPage() {
  const dispatch = useDispatch()
  const location = useLocation()
  const [error, setError] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  const form = useForm({
    mode: 'uncontrolled',
    initialValues: { email: location.state?.email ?? '', password: '' },
    validate: {
      email: isEmail('Enter a valid email'),
      password: hasLength({ min: 8 }, 'Password must be at least 8 characters'),
    },
  })

  // On success PublicRoute sees the new auth status and redirects.
  const handleSubmit = async (values) => {
    setError(null)
    setSubmitting(true)
    try {
      await dispatch(signIn(values)).unwrap()
    } catch (err) {
      form.setErrors(toFormErrors(err.details))
      setError(err.message)
      setSubmitting(false)
    }
  }

  return (
    <Stack gap={40}>
      <AuthHeading subtitle="Sign in to manage the menu and orders." />

      <form onSubmit={form.onSubmit(handleSubmit)} noValidate>
        <Stack gap="md">
          {location.state?.registered && !error && (
            <Alert color="green">Account created. Sign in to continue.</Alert>
          )}
          {error && <Alert color="red">{error}</Alert>}

          <TextInput
            label="Email"
            placeholder="admin@example.com"
            autoComplete="email"
            size="md"
            labelProps={labelProps}
            key={form.key('email')}
            {...form.getInputProps('email')}
          />
          <ShowHidePasswordInput
            label="Password"
            autoComplete="current-password"
            size="md"
            labelProps={labelProps}
            key={form.key('password')}
            {...form.getInputProps('password')}
          />

          <Button type="submit" fullWidth size="md" color="#18201c" mt="md" loading={submitting}>
            Sign in
          </Button>

          <Text size="sm" c="dimmed" ta="center">
            New restaurant owner?{' '}
            <Anchor component={Link} to={PATHS.REGISTER} c="#18201c" fw={500}>
              Create an account
            </Anchor>
          </Text>
        </Stack>
      </form>
    </Stack>
  )
}
