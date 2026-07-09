import axios, { AxiosError, AxiosRequestConfig, InternalAxiosRequestConfig } from 'axios'

type RetriableRequestConfig = InternalAxiosRequestConfig & {
  _retry?: boolean
}

let refreshPromise: Promise<void> | null = null
let isRedirecting = false

function redirectToLogin() {
  if (typeof window !== 'undefined' && !isRedirecting) {
    isRedirecting = true
    window.dispatchEvent(new Event('auth:logout'))
    window.location.href = '/user/auth/signin'
  }
}

export const apiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/v1',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
})

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as RetriableRequestConfig
    const status = error.response?.status
    const isRefreshRequest = originalRequest?.url?.includes('/auth/refresh')

    if (status === 401 && originalRequest && !originalRequest._retry && !isRefreshRequest) {
      originalRequest._retry = true

    //   try {
    //     if (!refreshPromise) {
    //       refreshPromise = apiClient.post('/auth/refresh').then(() => undefined).finally(() => {
    //         refreshPromise = null
    //       })
    //     }

    //     await refreshPromise

    //     return apiClient(originalRequest as AxiosRequestConfig)
    //   } catch (err) {
    //     redirectToLogin()
    //     // return Promise.reject(err)
    //   }
    }

    return Promise.reject(error)
  }
)