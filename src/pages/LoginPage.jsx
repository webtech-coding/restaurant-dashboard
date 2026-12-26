import { Alert, Anchor, Button, PasswordInput, Stack, Text, TextInput } from '@mantine/core'
import { hasLength, isEmail, useForm } from '@mantine/form'
import { useState } from 'react'
import { useDispatch } from 'react-redux'
import { Link, useLocation } from 'react-router'
import { signIn } from '../redux/slices/auth.slice'
import { PATHS } from '../routes/paths'
import { toFormErrors } from '../utils/formErrors'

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
    <form onSubmit={form.onSubmit(handleSubmit)}>
      <Stack>
        {location.state?.registered && !error && (
          <Alert color="green">Account created. Sign in to continue.</Alert>
        )}
        {error && <Alert color="red">{error}</Alert>}
        <TextInput
          label="Email"
          placeholder="you@restaurant.com"
          autoComplete="email"
          required
          key={form.key('email')}
          {...form.getInputProps('email')}
        />
        <PasswordInput
          label="Password"
          autoComplete="current-password"
          required
          key={form.key('password')}
          {...form.getInputProps('password')}
        />
        <Button type="submit" fullWidth loading={submitting}>
          Sign in
        </Button>
        <Text size="sm" ta="center">
          New restaurant owner?{' '}
          <Anchor component={Link} to={PATHS.REGISTER}>
            Create an account
          </Anchor>
        </Text>
      </Stack>
    </form>
  )
}
