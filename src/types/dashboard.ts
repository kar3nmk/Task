export type UserRecord = {
  id: number
  name: string
  email: string
  company: string
  role: string
  signupDate: string
}

export type DashboardResponse = {
  items: UserRecord[]
  total: number
}
