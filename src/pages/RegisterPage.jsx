import { Alert, Anchor, Button, PasswordInput, Stack, Text, TextInput } from '@mantine/core'
import { hasLength, isEmail, matches, useForm } from '@mantine/form'
import { useState } from 'react'
import { useDispatch } from 'react-redux'
import { Link, useNavigate } from 'react-router'
import { registerOwner } from '../features/auth/authSlice'
import { PATHS } from '../routes/paths'
import { toFormErrors } from '../utils/formErrors'

// Same rules as core-api's registerRestaurantOwnerSchema, which stays the source of truth.
export function RegisterPage() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const [error, setError] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  const form = useForm({
    mode: 'uncontrolled',
    initialValues: { name: '', email: '', phone: '', password: '' },
    validate: {
      name: hasLength({ min: 2, max: 60 }, 'Name must be 2–60 characters'),
      email: isEmail('Enter a valid email'),
      phone: matches(/^\+?[0-9]{7,15}$/, 'Phone must be 7–15 digits, optionally starting with +'),
      password: hasLength({ min: 8, max: 72 }, 'Password must be 8–72 characters'),
    },
  })

  // Registering doesn't sign the user in, so send them to the login page.
  const handleSubmit = async (values) => {
    setError(null)
    setSubmitting(true)
    try {
      await dispatch(registerOwner(values)).unwrap()
      navigate(PATHS.LOGIN, { state: { registered: true, email: values.email } })
    } catch (err) {
      form.setErrors(toFormErrors(err.details))
      setError(err.message)
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={form.onSubmit(handleSubmit)}>
      <Stack>
        {error && <Alert color="red">{error}</Alert>}
        <TextInput label="Name" required key={form.key('name')} {...form.getInputProps('name')} />
        <TextInput
          label="Email"
          autoComplete="email"
          required
          key={form.key('email')}
          {...form.getInputProps('email')}
        />
        <TextInput
          label="Phone"
          placeholder="+9779800000000"
          autoComplete="tel"
          required
          key={form.key('phone')}
          {...form.getInputProps('phone')}
        />
        <PasswordInput
          label="Password"
          autoComplete="new-password"
          required
          key={form.key('password')}
          {...form.getInputProps('password')}
        />
        <Button type="submit" fullWidth loading={submitting}>
          Create account
        </Button>
        <Text size="sm" ta="center">
          Already have an account?{' '}
          <Anchor component={Link} to={PATHS.LOGIN}>
            Sign in
          </Anchor>
        </Text>
      </Stack>
    </form>
  )
}
