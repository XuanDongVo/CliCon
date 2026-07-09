'use client'

import { useEffect, useMemo, useState } from 'react'
import { Card } from '@/components/ui/card'
import { auctionService } from '@/services/auctionService'
import type { Auction, AuctionStatus, UpdateAuctionRequest } from '@/types/auction'
import {
  Search,
  RefreshCcw,
  Pencil,
  Trash2,
  X,
  Save,
  Eye,
  Gavel,
} from 'lucide-react'

const statusOptions: AuctionStatus[] = ['DRAFT', 'SCHEDULED', 'OPEN', 'ENDED', 'CANCELLED']

const statusLabel: Record<AuctionStatus, string> = {
  DRAFT: 'Nháp',
  SCHEDULED: 'Sắp mở',
  OPEN: 'Đang mở',
  ENDED: 'Đã kết thúc',
  CANCELLED: 'Đã huỷ',
}

const statusClass: Record<AuctionStatus, string> = {
  DRAFT: 'bg-slate-50 text-slate-600 border-slate-200',
  SCHEDULED: 'bg-blue-50 text-blue-600 border-blue-200',
  OPEN: 'bg-emerald-50 text-emerald-600 border-emerald-200',
  ENDED: 'bg-zinc-50 text-zinc-600 border-zinc-200',
  CANCELLED: 'bg-red-50 text-red-600 border-red-200',
}

type EditForm = {
  productName: string
  imageUrl: string
  startPrice: string
  maxPrice: string
  startTime: string
  endTime: string
  inactivityLimitSeconds: string
  status: AuctionStatus
}

function toMoney(value?: number) {
  if (value === null || value === undefined) return '—'
  return new Intl.NumberFormat('vi-VN').format(value) + 'đ'
}

function toDateTimeLocal(value?: string) {
  if (!value) return ''
  return value.slice(0, 16)
}

function toBackendLocalDateTime(value: string) {
  if (!value) return undefined
  return value.length === 16 ? `${value}:00` : value
}

function getErrorMessage(error: unknown) {
  const maybe = error as { response?: { data?: { message?: string } }; message?: string }
  return maybe.response?.data?.message || maybe.message || 'Có lỗi xảy ra, vui lòng thử lại'
}

export default function AdminAuctionsPage() {
  const [auctions, setAuctions] = useState<Auction[]>([])
  const [keyword, setKeyword] = useState('')
  const [status, setStatus] = useState<AuctionStatus | ''>('')
  const [page, setPage] = useState(0)
  const [totalPages, setTotalPages] = useState(1)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [editingAuction, setEditingAuction] = useState<Auction | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const [editForm, setEditForm] = useState<EditForm>({
    productName: '',
    imageUrl: '',
    startPrice: '',
    maxPrice: '',
    startTime: '',
    endTime: '',
    inactivityLimitSeconds: '120',
    status: 'SCHEDULED',
  })

  const totalAuctions = useMemo(() => auctions.length, [auctions])

  const loadAuctions = async (nextPage = page) => {
    try {
      setIsLoading(true)
      setError('')

      const response = await auctionService.getAdminAuctions(
        nextPage,
        10,
        keyword.trim(),
        status,
      )

      const data = response.data
      if (Array.isArray(data)) {
        setAuctions(data)
        setTotalPages(1)
      } else {
        setAuctions(data?.content || [])
        setTotalPages(data?.totalPages || 1)
      }
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadAuctions(0)
    setPage(0)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status])

  const openEditModal = (auction: Auction) => {
    setEditingAuction(auction)
    setEditForm({
      productName: auction.productName || '',
      imageUrl: auction.productImage || '',
      startPrice: auction.startPrice?.toString() || '',
      maxPrice: auction.maxPrice?.toString() || '',
      startTime: toDateTimeLocal(auction.startTime),
      endTime: toDateTimeLocal(auction.endTime),
      inactivityLimitSeconds: '120',
      status: auction.status,
    })
  }

  const closeEditModal = () => {
    setEditingAuction(null)
    setError('')
  }

  const handleSearch = () => {
    setPage(0)
    loadAuctions(0)
  }

  const handleSave = async () => {
    if (!editingAuction) return

    const startPrice = Number(editForm.startPrice)
    const maxPrice = editForm.maxPrice ? Number(editForm.maxPrice) : undefined
    const inactivityLimitSeconds = Number(editForm.inactivityLimitSeconds || 120)

    if (!editForm.productName.trim()) {
      setError('Tên sản phẩm đấu giá không được để trống')
      return
    }

    if (!startPrice || startPrice <= 0) {
      setError('Giá khởi điểm phải lớn hơn 0')
      return
    }

    if (maxPrice !== undefined && maxPrice < startPrice) {
      setError('Giá mua ngay phải lớn hơn hoặc bằng giá khởi điểm')
      return
    }

    if (!editForm.startTime) {
      setError('Thời gian bắt đầu không được để trống')
      return
    }

    if (editForm.endTime && editForm.startTime >= editForm.endTime) {
      setError('Thời gian kết thúc phải sau thời gian bắt đầu')
      return
    }

    if (inactivityLimitSeconds < 120) {
      setError('Thời gian gia hạn tối thiểu là 120 giây')
      return
    }

    const payload: UpdateAuctionRequest = {
      bidProduct: {
        name: editForm.productName.trim(),
        imageUrls: editForm.imageUrl.trim() ? [editForm.imageUrl.trim()] : [],
      },
      startPrice,
      ...(maxPrice !== undefined ? { maxPrice } : {}),
      startTime: toBackendLocalDateTime(editForm.startTime),
      ...(editForm.endTime ? { endTime: toBackendLocalDateTime(editForm.endTime) } : {}),
      inactivityLimitSeconds,
      status: editForm.status,
    }

    try {
      setIsSaving(true)
      setError('')
      await auctionService.updateAdminAuction(editingAuction.id, payload)
      closeEditModal()
      await loadAuctions(page)
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setIsSaving(false)
    }
  }

  const handleDelete = async (auction: Auction) => {
    const accepted = window.confirm(
      `Bạn có chắc muốn xoá phiên đấu giá "${auction.productName}" không?\nPhiên sẽ được chuyển sang trạng thái Đã huỷ để giữ lịch sử bid/đơn hàng.`,
    )

    if (!accepted) return

    try {
      setIsLoading(true)
      setError('')
      await auctionService.deleteAdminAuction(auction.id)
      await loadAuctions(page)
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setIsLoading(false)
    }
  }

  const goPage = (nextPage: number) => {
    const safePage = Math.max(0, Math.min(nextPage, totalPages - 1))
    setPage(safePage)
    loadAuctions(safePage)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2">
        <div className="inline-flex w-fit items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
          <Gavel size={14} />
          Quản trị đấu giá
        </div>
        <h1 className="text-2xl font-bold text-foreground tracking-tight">Quản lý phiên đấu giá</h1>
        <p className="text-sm text-muted-foreground">
          Theo dõi, chỉnh sửa và huỷ các phiên đấu giá do seller tạo trên hệ thống.
        </p>
      </div>

      <Card className="p-5 bg-white border-border rounded-2xl shadow-sm">
        <div className="grid grid-cols-1 md:grid-cols-[1fr_220px_auto_auto] gap-3">
          <div className="relative">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              value={keyword}
              onChange={(event) => setKeyword(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') handleSearch()
              }}
              placeholder="Tìm theo tên sản phẩm đấu giá..."
              className="w-full rounded-xl border border-border bg-white py-2.5 pl-10 pr-3 text-sm outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/10"
            />
          </div>

          <select
            value={status}
            onChange={(event) => setStatus(event.target.value as AuctionStatus | '')}
            className="rounded-xl border border-border bg-white px-3 py-2.5 text-sm outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/10"
          >
            <option value="">Tất cả trạng thái</option>
            {statusOptions.map((item) => (
              <option key={item} value={item}>
                {statusLabel[item]}
              </option>
            ))}
          </select>

          <button
            onClick={handleSearch}
            className="rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white hover:bg-primary/90 transition-colors"
          >
            Tìm kiếm
          </button>

          <button
            onClick={() => loadAuctions(page)}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-border px-4 py-2.5 text-sm font-semibold text-muted-foreground hover:bg-accent transition-colors"
          >
            <RefreshCcw size={16} />
            Làm mới
          </button>
        </div>

        {error && (
          <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
            {error}
          </div>
        )}
      </Card>

      <Card className="p-0 overflow-hidden bg-white border-border rounded-2xl shadow-sm">
        <div className="flex items-center justify-between border-b border-border p-5">
          <div>
            <h2 className="text-lg font-bold text-foreground">Danh sách phiên đấu giá</h2>
            <p className="mt-1 text-xs text-muted-foreground">Đang hiển thị {totalAuctions} phiên</p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-muted/30 border-b border-border">
              <tr>
                <th className="px-5 py-3 text-xs font-bold uppercase tracking-wider text-muted-foreground">Sản phẩm</th>
                <th className="px-5 py-3 text-xs font-bold uppercase tracking-wider text-muted-foreground">Giá hiện tại</th>
                <th className="px-5 py-3 text-xs font-bold uppercase tracking-wider text-muted-foreground">Khởi điểm</th>
                <th className="px-5 py-3 text-xs font-bold uppercase tracking-wider text-muted-foreground">Thời gian</th>
                <th className="px-5 py-3 text-xs font-bold uppercase tracking-wider text-muted-foreground">Bid</th>
                <th className="px-5 py-3 text-xs font-bold uppercase tracking-wider text-muted-foreground">Trạng thái</th>
                <th className="px-5 py-3 text-right text-xs font-bold uppercase tracking-wider text-muted-foreground">Thao tác</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-border">
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="px-5 py-10 text-center text-muted-foreground">
                    Đang tải danh sách phiên đấu giá...
                  </td>
                </tr>
              ) : auctions.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-10 text-center text-muted-foreground">
                    Chưa có phiên đấu giá phù hợp.
                  </td>
                </tr>
              ) : (
                auctions.map((auction) => (
                  <tr key={auction.id} className="hover:bg-accent/30 transition-colors">
                    <td className="px-5 py-4 min-w-[280px]">
                      <div className="flex items-center gap-3">
                        <div className="h-14 w-16 overflow-hidden rounded-xl border border-border bg-muted/40 flex-shrink-0">
                          {auction.productImage ? (
                            <img
                              src={auction.productImage}
                              alt={auction.productName}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-xs text-muted-foreground">
                              No image
                            </div>
                          )}
                        </div>
                        <div>
                          <p className="font-semibold text-foreground line-clamp-2">{auction.productName}</p>
                          <p className="mt-1 text-xs text-muted-foreground">ID: {auction.id.slice(0, 8)}...</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 font-bold text-primary">{toMoney(auction.currentPrice)}</td>
                    <td className="px-5 py-4 text-muted-foreground">{toMoney(auction.startPrice)}</td>
                    <td className="px-5 py-4 text-muted-foreground min-w-[210px]">
                      <p>Bắt đầu: {auction.startTime ? new Date(auction.startTime).toLocaleString('vi-VN') : '—'}</p>
                      <p className="mt-1">Kết thúc: {auction.endTime ? new Date(auction.endTime).toLocaleString('vi-VN') : '—'}</p>
                    </td>
                    <td className="px-5 py-4 text-muted-foreground">{auction.totalBids}</td>
                    <td className="px-5 py-4">
                      <span className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold ${statusClass[auction.status]}`}>
                        {statusLabel[auction.status]}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-2">
                        <a
                          href={`/user/auction/${auction.id}`}
                          target="_blank"
                          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border text-muted-foreground hover:bg-accent"
                          title="Xem trang người dùng"
                        >
                          <Eye size={16} />
                        </a>
                        <button
                          onClick={() => openEditModal(auction)}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border text-muted-foreground hover:bg-accent"
                          title="Sửa phiên"
                        >
                          <Pencil size={16} />
                        </button>
                        <button
                          onClick={() => handleDelete(auction)}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-red-200 text-red-500 hover:bg-red-50"
                          title="Xoá phiên"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between border-t border-border px-5 py-4">
          <button
            onClick={() => goPage(page - 1)}
            disabled={page <= 0 || isLoading}
            className="rounded-xl border border-border px-4 py-2 text-sm font-semibold text-muted-foreground disabled:opacity-40"
          >
            Trang trước
          </button>
          <span className="text-sm text-muted-foreground">
            Trang {page + 1} / {Math.max(totalPages, 1)}
          </span>
          <button
            onClick={() => goPage(page + 1)}
            disabled={page + 1 >= totalPages || isLoading}
            className="rounded-xl border border-border px-4 py-2 text-sm font-semibold text-muted-foreground disabled:opacity-40"
          >
            Trang sau
          </button>
        </div>
      </Card>

      {editingAuction && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-border p-5">
              <div>
                <h3 className="text-lg font-bold text-foreground">Sửa phiên đấu giá</h3>
                <p className="mt-1 text-xs text-muted-foreground">Cập nhật thông tin phiên và trạng thái hiển thị.</p>
              </div>
              <button onClick={closeEditModal} className="rounded-lg p-2 hover:bg-accent">
                <X size={18} />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-4 p-5 md:grid-cols-2">
              <label className="md:col-span-2 space-y-1.5 text-sm font-medium">
                Tên sản phẩm đấu giá
                <input
                  value={editForm.productName}
                  onChange={(event) => setEditForm((prev) => ({ ...prev, productName: event.target.value }))}
                  className="w-full rounded-xl border border-border px-3 py-2.5 text-sm outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/10"
                />
              </label>

              <label className="md:col-span-2 space-y-1.5 text-sm font-medium">
                URL ảnh đại diện
                <input
                  value={editForm.imageUrl}
                  onChange={(event) => setEditForm((prev) => ({ ...prev, imageUrl: event.target.value }))}
                  placeholder="https://..."
                  className="w-full rounded-xl border border-border px-3 py-2.5 text-sm outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/10"
                />
              </label>

              <label className="space-y-1.5 text-sm font-medium">
                Giá khởi điểm
                <input
                  type="number"
                  min="0"
                  value={editForm.startPrice}
                  onChange={(event) => setEditForm((prev) => ({ ...prev, startPrice: event.target.value }))}
                  className="w-full rounded-xl border border-border px-3 py-2.5 text-sm outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/10"
                />
              </label>

              <label className="space-y-1.5 text-sm font-medium">
                Giá mua ngay
                <input
                  type="number"
                  min="0"
                  value={editForm.maxPrice}
                  onChange={(event) => setEditForm((prev) => ({ ...prev, maxPrice: event.target.value }))}
                  className="w-full rounded-xl border border-border px-3 py-2.5 text-sm outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/10"
                />
              </label>

              <label className="space-y-1.5 text-sm font-medium">
                Thời gian bắt đầu
                <input
                  type="datetime-local"
                  value={editForm.startTime}
                  onChange={(event) => setEditForm((prev) => ({ ...prev, startTime: event.target.value }))}
                  className="w-full rounded-xl border border-border px-3 py-2.5 text-sm outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/10"
                />
              </label>

              <label className="space-y-1.5 text-sm font-medium">
                Thời gian kết thúc
                <input
                  type="datetime-local"
                  value={editForm.endTime}
                  onChange={(event) => setEditForm((prev) => ({ ...prev, endTime: event.target.value }))}
                  className="w-full rounded-xl border border-border px-3 py-2.5 text-sm outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/10"
                />
              </label>

              <label className="space-y-1.5 text-sm font-medium">
                Gia hạn không hoạt động, giây
                <input
                  type="number"
                  min="120"
                  value={editForm.inactivityLimitSeconds}
                  onChange={(event) => setEditForm((prev) => ({ ...prev, inactivityLimitSeconds: event.target.value }))}
                  className="w-full rounded-xl border border-border px-3 py-2.5 text-sm outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/10"
                />
              </label>

              <label className="space-y-1.5 text-sm font-medium">
                Trạng thái
                <select
                  value={editForm.status}
                  onChange={(event) => setEditForm((prev) => ({ ...prev, status: event.target.value as AuctionStatus }))}
                  className="w-full rounded-xl border border-border px-3 py-2.5 text-sm outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/10"
                >
                  {statusOptions.map((item) => (
                    <option key={item} value={item}>
                      {statusLabel[item]}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {error && (
              <div className="mx-5 mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                {error}
              </div>
            )}

            <div className="flex justify-end gap-3 border-t border-border p-5">
              <button
                onClick={closeEditModal}
                className="rounded-xl border border-border px-4 py-2 text-sm font-semibold text-muted-foreground hover:bg-accent"
              >
                Huỷ
              </button>
              <button
                onClick={handleSave}
                disabled={isSaving}
                className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary/90 disabled:opacity-60"
              >
                <Save size={16} />
                {isSaving ? 'Đang lưu...' : 'Lưu thay đổi'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
