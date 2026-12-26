import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import { authApi } from '../../api/auth.api'
import { refreshSession } from '../../api/client'

export const ROLES = Object.freeze({ RESTAURANT_OWNER: 'RESTAURANT_OWNER' })

// status: 'idle' → 'checking' (restoring the session on load) → 'authenticated' | 'unauthenticated'
const initialState = {
  user: null,
  status: 'idle',
}

// Thunks reject with plain objects because Redux state and actions must stay serializable.
const toRejectValue = (error) => ({
  code: error.code,
  message: error.message,
  details: error.details,
})

// The backend signs in every role, but this dashboard is only for restaurant owners.
const assertOwner = async (user) => {
  if (user?.role !== ROLES.RESTAURANT_OWNER) {
    await authApi.signOut().catch(() => {})
    throw Object.assign(new Error('This dashboard is only for restaurant owners'), {
      code: 'FORBIDDEN',
    })
  }
  return user
}

// Runs once on app load. The cookies are httpOnly, so asking for a refresh is the only way
// to learn whether a session exists. The refresh response includes the user.
export const restoreSession = createAsyncThunk(
  'auth/restoreSession',
  async (_, { rejectWithValue }) => {
    try {
      const res = await refreshSession()
      return await assertOwner(res.data.data.user)
    } catch (error) {
      return rejectWithValue(toRejectValue(error))
    }
  },
)

export const signIn = createAsyncThunk('auth/signIn', async (credentials, { rejectWithValue }) => {
  try {
    const { user } = await authApi.signIn(credentials)
    return await assertOwner(user)
  } catch (error) {
    return rejectWithValue(toRejectValue(error))
  }
})

export const registerOwner = createAsyncThunk(
  'auth/registerOwner',
  async (payload, { rejectWithValue }) => {
    try {
      return (await authApi.registerOwner(payload)).user
    } catch (error) {
      return rejectWithValue(toRejectValue(error))
    }
  },
)

export const signOut = createAsyncThunk('auth/signOut', async () => {
  // Clear local state even if the server call fails (e.g. the session already expired).
  await authApi.signOut().catch(() => {})
})

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    sessionExpired: (state) => {
      state.user = null
      state.status = 'unauthenticated'
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(restoreSession.pending, (state) => {
        state.status = 'checking'
      })
      .addCase(restoreSession.fulfilled, (state, action) => {
        state.user = action.payload
        state.status = 'authenticated'
      })
      .addCase(restoreSession.rejected, (state) => {
        state.user = null
        state.status = 'unauthenticated'
      })
      .addCase(signIn.fulfilled, (state, action) => {
        state.user = action.payload
        state.status = 'authenticated'
      })
      .addCase(signOut.fulfilled, (state) => {
        state.user = null
        state.status = 'unauthenticated'
      })
  },
})

export const { sessionExpired } = authSlice.actions

export const selectCurrentUser = (state) => state.auth.user
export const selectAuthStatus = (state) => state.auth.status

export default authSlice.reducer
