// Turns core-api validation details ([{ field, message }]) into Mantine form errors.
export const toFormErrors = (details) =>
  Array.isArray(details)
    ? Object.fromEntries(details.map(({ field, message }) => [field, message]))
    : {}
