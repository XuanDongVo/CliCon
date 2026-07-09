'use client'

import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import Container from '@/components/ui/container'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { auctionService } from '@/services/auctionService'
import type { CreateAuctionRequest } from '@/types/auction'
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Gavel,
  Loader2,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react'

type SelectedImage = {
  id: string
  previewUrl: string
  file: File
}

type FormState = {
  productName: string
  startPrice: string
  maxPrice: string
  startTime: string
  endTime: string
  inactivityLimitSeconds: string
}

const initialFormData: FormState = {
  productName: '',
  startPrice: '',
  maxPrice: '',
  startTime: '',
  endTime: '',
  inactivityLimitSeconds: '120',
}

function toBackendLocalDateTime(value: string) {
  if (!value) return value
  return value.length === 16 ? `${value}:00` : value
}

function formatCurrency(value: string) {
  const numberValue = Number(value)
  if (!value || Number.isNaN(numberValue)) return '0đ'

  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
    maximumFractionDigits: 0,
  }).format(numberValue)
}

function getErrorMessage(error: unknown) {
  const axiosLikeError = error as {
    response?: { data?: { message?: string } }
    message?: string
  }

  return (
    axiosLikeError.response?.data?.message ||
    axiosLikeError.message ||
    'Không thể tạo phiên đấu giá. Vui lòng thử lại.'
  )
}

export default function CreateAuctionPage() {
  const router = useRouter()
  const [formData, setFormData] = useState<FormState>(initialFormData)
  const [selectedImages, setSelectedImages] = useState<SelectedImage[]>([])
  const [selectedPreviewIndex, setSelectedPreviewIndex] = useState(0)
  const [isPreparingImages, setIsPreparingImages] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  useEffect(() => {
    return () => {
      selectedImages.forEach((image) => {
        if (image.previewUrl.startsWith('blob:')) {
          URL.revokeObjectURL(image.previewUrl)
        }
      })
    }
  }, [selectedImages])

  const handleInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    setError(null)
    setSuccess(null)
  }

  const handleSelectImages = (event: ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(event.target.files ?? [])
    if (selectedFiles.length === 0) return

    setError(null)
    setIsPreparingImages(true)

    try {
      const newImages: SelectedImage[] = selectedFiles.map((file) => {
        if (!file.type.startsWith('image/')) {
          throw new Error(`File ${file.name} không phải là ảnh hợp lệ.`)
        }

        if (file.size > 8 * 1024 * 1024) {
          throw new Error(`File ${file.name} quá lớn. Dung lượng tối đa là 8MB.`)
        }

        return {
          id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
          previewUrl: URL.createObjectURL(file),
          file,
        }
      })

      setSelectedImages((prev) => {
        const next = [...prev, ...newImages]
        setSelectedPreviewIndex(next.length - 1)
        return next
      })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể chọn ảnh.')
    } finally {
      setIsPreparingImages(false)
      event.target.value = ''
    }
  }

  const handleRemoveImage = (index: number) => {
    const imageToRemove = selectedImages[index]
    if (imageToRemove?.previewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(imageToRemove.previewUrl)
    }

    const nextImages = selectedImages.filter((_, currentIndex) => currentIndex !== index)
    setSelectedImages(nextImages)

    if (nextImages.length === 0) {
      setSelectedPreviewIndex(0)
      return
    }

    if (selectedPreviewIndex >= nextImages.length) {
      setSelectedPreviewIndex(nextImages.length - 1)
    }
  }

  const validateForm = () => {
    if (!formData.productName.trim()) {
      setError('Vui lòng nhập tên sản phẩm đấu giá.')
      return false
    }

    if (selectedImages.length === 0) {
      setError('Vui lòng chọn ít nhất 1 ảnh sản phẩm đấu giá.')
      return false
    }

    const startPrice = Number(formData.startPrice)
    if (!formData.startPrice || Number.isNaN(startPrice) || startPrice <= 0) {
      setError('Giá khởi điểm phải lớn hơn 0.')
      return false
    }

    if (formData.maxPrice) {
      const maxPrice = Number(formData.maxPrice)
      if (Number.isNaN(maxPrice) || maxPrice < startPrice) {
        setError('Giá mua ngay phải lớn hơn hoặc bằng giá khởi điểm.')
        return false
      }
    }

    if (!formData.startTime) {
      setError('Vui lòng chọn thời gian bắt đầu.')
      return false
    }

    if (formData.endTime) {
      const startTime = new Date(formData.startTime)
      const endTime = new Date(formData.endTime)
      if (endTime <= startTime) {
        setError('Thời gian kết thúc phải sau thời gian bắt đầu.')
        return false
      }
    }

    const inactivityLimitSeconds = Number(formData.inactivityLimitSeconds || 120)
    if (Number.isNaN(inactivityLimitSeconds) || inactivityLimitSeconds < 30) {
      setError('Thời gian gia hạn tối thiểu là 30 giây.')
      return false
    }

    return true
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError(null)
    setSuccess(null)

    if (!validateForm()) return

    setIsLoading(true)

    try {
      const request: CreateAuctionRequest = {
        bidProduct: {
          name: formData.productName.trim(),
        },
        startPrice: Number(formData.startPrice),
        maxPrice: formData.maxPrice ? Number(formData.maxPrice) : undefined,
        startTime: toBackendLocalDateTime(formData.startTime),
        endTime: formData.endTime ? toBackendLocalDateTime(formData.endTime) : undefined,
        inactivityLimitSeconds: Number(formData.inactivityLimitSeconds || 120),
      }

      const files = selectedImages.map((image) => image.file)
      const result = await auctionService.createAuctionWithImages(request, files)

      if (!result.success || !result.data?.id) {
        throw new Error(result.message || 'Tạo phiên đấu giá thất bại.')
      }

      setSuccess('Tạo phiên đấu giá thành công. Đang chuyển sang trang đấu giá...')

      window.setTimeout(() => {
        router.push(`/user/auction/${result.data.id}`)
      }, 900)
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Container className="py-10 md:py-14">
      <div className="mx-auto max-w-5xl">
        <div className="mb-6 flex items-center justify-between gap-3">
          <Button type="button" variant="outline" onClick={() => router.back()}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Quay lại
          </Button>
        </div>

        <div className="mb-8 rounded-3xl border border-orange-100 bg-gradient-to-r from-orange-50 via-white to-rose-50 p-6 md:p-8">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/80 px-3 py-1 text-xs font-semibold tracking-wide text-primary shadow-sm">
            <Sparkles className="h-3.5 w-3.5" />
            Seller Studio
          </div>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 md:text-4xl">
            Tạo phiên đấu giá
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-600 md:text-base">
            Tạo sản phẩm riêng cho đấu giá, thiết lập giá khởi điểm, thời gian bắt đầu và ảnh hiển thị trên trang đấu giá người dùng.
          </p>
        </div>

        <Card className="overflow-hidden border border-slate-200 shadow-xl shadow-slate-200/50">
          {error && (
            <Alert className="m-6 border-red-200 bg-red-50">
              <AlertCircle className="h-4 w-4 text-red-600" />
              <AlertDescription className="text-red-800">{error}</AlertDescription>
            </Alert>
          )}

          {success && (
            <Alert className="m-6 border-emerald-200 bg-emerald-50">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              <AlertDescription className="text-emerald-800">{success}</AlertDescription>
            </Alert>
          )}

          <form onSubmit={handleSubmit} className="grid gap-6 p-6 md:grid-cols-5 md:p-8">
            <div className="space-y-6 md:col-span-3">
              <div className="rounded-2xl border border-slate-200 bg-white p-5">
                <div className="flex items-center gap-2">
                  <Gavel className="h-4 w-4 text-primary" />
                  <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
                    Thông tin sản phẩm đấu giá
                  </h2>
                </div>

                <div className="mt-4 space-y-4">
                  <div>
                    <label className="mb-2 block text-sm font-medium">Tên sản phẩm đấu giá *</label>
                    <Input
                      type="text"
                      name="productName"
                      value={formData.productName}
                      onChange={handleInputChange}
                      placeholder="VD: Chevrolet Corvette Stingray Rapid Blue"
                      required
                    />
                    <p className="mt-1 text-xs text-slate-500">
                      Sản phẩm này được lưu riêng cho đấu giá, không phải sản phẩm catalog thường.
                    </p>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium">Ảnh sản phẩm *</label>
                    <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-primary/40 bg-primary/5 px-4 py-6 text-sm font-medium text-primary transition hover:bg-primary/10">
                      {isPreparingImages ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Đang chuẩn bị ảnh...
                        </>
                      ) : (
                        <>
                          <Upload className="h-4 w-4" />
                          Chọn ảnh từ máy tính
                        </>
                      )}
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        className="hidden"
                        onChange={handleSelectImages}
                        disabled={isPreparingImages || isLoading}
                      />
                    </label>
                    <p className="mt-1 text-xs text-slate-500">
                      Ảnh sẽ được upload khi bấm nút tạo phiên đấu giá.
                    </p>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5">
                <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
                  Cài đặt phiên đấu giá
                </h2>

                <div className="mt-4 grid gap-4 md:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm font-medium">Giá khởi điểm *</label>
                    <Input
                      type="number"
                      name="startPrice"
                      value={formData.startPrice}
                      onChange={handleInputChange}
                      placeholder="VD: 300000"
                      min="0"
                      step="1000"
                      required
                    />
                    <p className="mt-1 text-xs text-slate-500">{formatCurrency(formData.startPrice)}</p>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium">Giá mua ngay</label>
                    <Input
                      type="number"
                      name="maxPrice"
                      value={formData.maxPrice}
                      onChange={handleInputChange}
                      placeholder="Không bắt buộc"
                      min="0"
                      step="1000"
                    />
                    <p className="mt-1 text-xs text-slate-500">{formatCurrency(formData.maxPrice)}</p>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium">Thời gian bắt đầu *</label>
                    <Input
                      type="datetime-local"
                      name="startTime"
                      value={formData.startTime}
                      onChange={handleInputChange}
                      required
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium">Thời gian kết thúc</label>
                    <Input
                      type="datetime-local"
                      name="endTime"
                      value={formData.endTime}
                      onChange={handleInputChange}
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="mb-2 block text-sm font-medium">Thời gian gia hạn khi không có bid mới</label>
                    <Input
                      type="number"
                      name="inactivityLimitSeconds"
                      value={formData.inactivityLimitSeconds}
                      onChange={handleInputChange}
                      min="30"
                      step="30"
                    />
                    <p className="mt-1 text-xs text-slate-500">
                      Mặc định 120 giây. Nếu không có bid mới trong thời gian này, phiên có thể kết thúc theo logic backend.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-6 md:col-span-2">
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <h3 className="text-sm font-semibold text-slate-700">Xem trước ảnh</h3>

                <div className="mt-3 overflow-hidden rounded-xl border border-slate-200 bg-white">
                  {selectedImages.length > 0 ? (
                    <img
                      src={selectedImages[selectedPreviewIndex].previewUrl}
                      alt={`Ảnh sản phẩm ${selectedPreviewIndex + 1}`}
                      className="h-60 w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-60 items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200 px-5 text-center text-sm text-slate-500">
                      Chưa có ảnh. Hãy chọn ảnh để xem trước sản phẩm đấu giá.
                    </div>
                  )}
                </div>

                <div className="mt-3 grid max-h-56 grid-cols-3 gap-2 overflow-y-auto pr-1">
                  {selectedImages.map((image, index) => (
                    <div
                      key={image.id}
                      className={`group relative overflow-hidden rounded-lg border ${
                        selectedPreviewIndex === index
                          ? 'border-primary ring-2 ring-primary/20'
                          : 'border-slate-200'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setSelectedPreviewIndex(index)}
                        className="block w-full"
                      >
                        <img
                          src={image.previewUrl}
                          alt={`Thumbnail ${index + 1}`}
                          className="h-20 w-full object-cover"
                        />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemoveImage(index)}
                        className="absolute right-1 top-1 rounded-full bg-white/90 p-1 text-slate-600 hover:bg-red-100 hover:text-red-600"
                        aria-label={`Xóa ảnh ${index + 1}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>

                <p className="mt-2 text-xs text-slate-500">
                  Đã chọn {selectedImages.length} ảnh
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-4 text-sm text-slate-600">
                <p className="font-medium text-slate-700">Gợi ý tạo phiên tốt hơn</p>
                <ul className="mt-2 list-disc space-y-1 pl-4">
                  <li>Dùng ảnh rõ, nền sạch, thấy đúng sản phẩm.</li>
                  <li>Giá khởi điểm nên đủ thấp để kéo lượt bid đầu.</li>
                  <li>Giá mua ngay nên cao hơn giá khởi điểm để tránh lỗi validate.</li>
                </ul>
              </div>
            </div>

            <div className="flex flex-col gap-3 pt-2 sm:flex-row md:col-span-5">
              <Button
                type="submit"
                disabled={isLoading || isPreparingImages}
                className="flex-1"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Đang tạo phiên...
                  </>
                ) : (
                  'Tạo phiên đấu giá'
                )}
              </Button>

              <Button
                type="button"
                variant="outline"
                onClick={() => router.back()}
                className="sm:w-40"
                disabled={isLoading}
              >
                Hủy
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </Container>
  )
}
