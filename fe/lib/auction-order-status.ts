import type { AuctionPaymentStatus, AuctionOrderStatus } from '@/types/order'

export const auctionOrderStatusLabels: Record<AuctionOrderStatus, string> = {
  PENDING_PAYMENT: 'Chờ thanh toán',
  PLACED: 'Đã thanh toán',
  PAYMENT_FAILED: 'Thanh toán thất bại',
  EXPIRED: 'Hết hạn',
  CANCELLED: 'Đã hủy',
}

export const auctionPaymentStatusLabels: Record<AuctionPaymentStatus, string> = {
  UNPAID: 'Chưa thanh toán',
  PAID: 'Đã thanh toán',
  FAILED: 'Thất bại',
  EXPIRED: 'Hết hạn',
}

export const auctionOrderFilterOptions = [
  { value: 'ALL', label: 'Tất cả' },
  { value: 'PENDING_PAYMENT', label: 'Chờ thanh toán' },
  { value: 'PLACED', label: 'Đã thanh toán' },
  { value: 'EXPIRED', label: 'Hết hạn' },
] as const

export type AuctionOrderFilterValue = (typeof auctionOrderFilterOptions)[number]['value']

export const getAuctionOrderStatusBadgeClass = (status: AuctionOrderStatus) => {
  switch (status) {
    case 'PENDING_PAYMENT':
      return 'border-amber-200 bg-amber-50 text-amber-800'
    case 'PLACED':
      return 'border-emerald-200 bg-emerald-50 text-emerald-700'
    case 'EXPIRED':
      return 'border-rose-200 bg-rose-50 text-rose-700'
    case 'PAYMENT_FAILED':
      return 'border-orange-200 bg-orange-50 text-orange-700'
    case 'CANCELLED':
      return 'border-neutral-200 bg-neutral-50 text-neutral-500'
    default:
      return 'border-neutral-200 bg-neutral-50 text-neutral-700'
  }
}

export const getAuctionPaymentStatusBadgeClass = (status: AuctionPaymentStatus) => {
  switch (status) {
    case 'UNPAID':
      return 'border-amber-200 bg-amber-50 text-amber-800'
    case 'PAID':
      return 'border-emerald-200 bg-emerald-50 text-emerald-700'
    case 'FAILED':
      return 'border-orange-200 bg-orange-50 text-orange-700'
    case 'EXPIRED':
      return 'border-rose-200 bg-rose-50 text-rose-700'
    default:
      return 'border-neutral-200 bg-neutral-50 text-neutral-700'
  }
}

export const getAuctionOrderRemainingText = (deadline?: string) => {
  if (!deadline) return '--'

  const diff = new Date(deadline).getTime() - Date.now()
  if (diff <= 0) return 'Hết hạn'

  const totalSeconds = Math.floor(diff / 1000)
  const hours = Math.floor(totalSeconds / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60

  return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds
    .toString()
    .padStart(2, '0')}`
}

export const getAuctionOrderRemainingMinutes = (deadline?: string) => {
  if (!deadline) return Number.POSITIVE_INFINITY
  return Math.max(0, Math.floor((new Date(deadline).getTime() - Date.now()) / 60000))
}
