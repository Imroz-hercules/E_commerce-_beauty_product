import { create } from 'zustand'

interface UserState {
  _initialized: boolean
}

export const useUserStore = create<UserState>(() => ({
  _initialized: false,
}))
