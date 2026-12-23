// One error shape for the whole app, whatever went wrong.
// core-api errors look like { success: false, error: { code, message, details? } }.
export class ApiError extends Error {
  constructor({
    status = 0,
    code = 'UNKNOWN_ERROR',
    message = 'Something went wrong',
    details,
  } = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
    this.details = details
  }
}

export const toApiError = (error) => {
  if (error instanceof ApiError) return error

  if (error?.response) {
    const { status, data } = error.response
    return new ApiError({
      status,
      code: data?.error?.code,
      message: data?.error?.message || error.message,
      details: data?.error?.details,
    })
  }

  if (error?.request) {
    return new ApiError({ code: 'NETWORK_ERROR', message: 'Cannot reach the server' })
  }

  return new ApiError({ message: error?.message })
}
