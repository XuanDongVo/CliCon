"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  CalendarDays,
  CheckCircle2,
  CircleHelp,
  Eye,
  FileText,
  Gavel,
  Mail,
  MessageSquare,
  Package,
  Phone,
  RefreshCcw,
  UserRound,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { complaintService } from "@/services/complaint";
import type {
  ComplaintResponse,
  ComplaintStatus,
  ComplaintTargetType,
  ComplaintType,
} from "@/types/complaint";

const statusOptions: { value: ComplaintStatus; label: string }[] = [
  { value: "PENDING", label: "Chờ xử lý" },
  { value: "PROCESSING", label: "Đang xử lý" },
  { value: "RESOLVED", label: "Đã xử lý" },
  { value: "REJECTED", label: "Từ chối" },
  { value: "CANCELLED", label: "Đã hủy" },
];

const complaintTypeLabels: Partial<Record<ComplaintType, string>> = {
  PRODUCT_NOT_AS_DESCRIBED: "Sản phẩm sai mô tả",
  PRODUCT_DAMAGED: "Sản phẩm bị lỗi / hư hỏng",
  AUCTION_BID_PROBLEM: "Vấn đề đặt giá đấu giá",
  AUCTION_RESULT_PROBLEM: "Sai kết quả phiên đấu giá",
  PAYMENT_PROBLEM: "Vấn đề thanh toán",
  SHIPPING_PROBLEM: "Vấn đề vận chuyển",
  SELLER_NO_RESPONSE: "Người bán không phản hồi",
  OTHER: "Vấn đề khác",
};

function targetTypeLabel(targetType: ComplaintTargetType) {
  switch (targetType) {
    case "ORDER":
      return "Đơn hàng";
    case "AUCTION_SESSION":
      return "Phiên đấu giá";
    case "OTHER":
      return "Khác";
    default:
      return targetType;
  }
}

function statusLabel(status: ComplaintStatus) {
  return statusOptions.find((item) => item.value === status)?.label || status;
}

function complaintTypeLabel(type: ComplaintType) {
  return complaintTypeLabels[type] || type;
}

function statusClass(status: ComplaintStatus) {
  switch (status) {
    case "PENDING":
      return "bg-amber-50 text-amber-700 border-amber-200";
    case "PROCESSING":
      return "bg-blue-50 text-blue-700 border-blue-200";
    case "RESOLVED":
      return "bg-green-50 text-green-700 border-green-200";
    case "REJECTED":
      return "bg-red-50 text-red-700 border-red-200";
    case "CANCELLED":
      return "bg-neutral-100 text-neutral-600 border-neutral-200";
    default:
      return "bg-neutral-100 text-neutral-600 border-neutral-200";
  }
}

function targetClass(targetType: ComplaintTargetType) {
  switch (targetType) {
    case "ORDER":
      return "bg-sky-50 text-sky-700 border-sky-100";
    case "AUCTION_SESSION":
      return "bg-violet-50 text-violet-700 border-violet-100";
    case "OTHER":
      return "bg-neutral-100 text-neutral-600 border-neutral-200";
    default:
      return "bg-neutral-100 text-neutral-600 border-neutral-200";
  }
}

function TargetIcon({ targetType }: { targetType: ComplaintTargetType }) {
  if (targetType === "ORDER") return <Package size={16} />;
  if (targetType === "AUCTION_SESSION") return <Gavel size={16} />;
  return <CircleHelp size={16} />;
}

function formatDate(value?: string | null) {
  if (!value) return "—";

  return new Date(value).toLocaleString("vi-VN", {
    hour: "2-digit",
    minute: "2-digit",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

function formatShortDate(value?: string | null) {
  if (!value) return { time: "—", date: "—" };

  const date = new Date(value);

  return {
    time: date.toLocaleTimeString("vi-VN", {
      hour: "2-digit",
      minute: "2-digit",
    }),
    date: date.toLocaleDateString("vi-VN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    }),
  };
}

function shortId(id?: string | null) {
  if (!id) return "—";
  return `#${id.slice(0, 8)}`;
}

function contactText(item: ComplaintResponse) {
  if (item.contactEmail) return item.contactEmail;
  if (item.contactPhone) return item.contactPhone;
  return "Chưa có thông tin liên hệ";
}

export default function AdminComplaintsPage() {
  const [complaints, setComplaints] = useState<ComplaintResponse[]>([]);
  const [selected, setSelected] = useState<ComplaintResponse | null>(null);
  const [statusFilter, setStatusFilter] = useState<ComplaintStatus | "">("");
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  const [newStatus, setNewStatus] = useState<ComplaintStatus>("PROCESSING");
  const [adminReply, setAdminReply] = useState("");

  const stats = useMemo(
    () => ({
      total: complaints.length,
      pending: complaints.filter((item) => item.status === "PENDING").length,
      processing: complaints.filter((item) => item.status === "PROCESSING")
        .length,
      done: complaints.filter(
        (item) => item.status === "RESOLVED" || item.status === "REJECTED",
      ).length,
    }),
    [complaints],
  );

  const loadComplaints = useCallback(async () => {
    try {
      setLoading(true);

      const response = await complaintService.getAdminComplaints(
        statusFilter || undefined,
        0,
        20,
      );

      setComplaints(response.data?.content ?? []);
    } catch (error: any) {
      toast.error(
        error?.response?.data?.message || "Không thể tải danh sách khiếu nại",
      );
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    loadComplaints();
  }, [loadComplaints]);

  useEffect(() => {
    if (!selected) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setSelected(null);
      }
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [selected]);

  function openComplaintModal(item: ComplaintResponse) {
    setSelected(item);
    setNewStatus(item.status);
    setAdminReply(item.adminReply || "");
  }

  function handleChangeFilter(value: ComplaintStatus | "") {
    setStatusFilter(value);
    setSelected(null);
  }

  async function handleUpdateStatus() {
    if (!selected) return;

    try {
      setUpdating(true);

      const response = await complaintService.updateComplaintStatus(
        selected.id,
        {
          status: newStatus,
          adminReply: adminReply.trim() || undefined,
        },
      );

      toast.success("Cập nhật khiếu nại thành công");

      if (response.data) {
        setSelected(response.data);
        setComplaints((prev) =>
          prev.map((item) =>
            item.id === response.data!.id ? response.data! : item,
          ),
        );
      }
    } catch (error: any) {
      toast.error(
        error?.response?.data?.message || "Cập nhật khiếu nại thất bại",
      );
    } finally {
      setUpdating(false);
    }
  }

  return (
    <>
      <div className="min-h-[calc(100vh-88px)] bg-neutral-50 px-4 py-5 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-[1480px]">
          <div className="mb-5 flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
            <div>
              <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.35em] text-neutral-400">
                Admin
              </p>
              <h1 className="text-2xl font-bold text-neutral-950 sm:text-3xl">
                Quản lý khiếu nại
              </h1>
              <p className="mt-2 max-w-2xl text-sm text-neutral-500 sm:text-base">
                Theo dõi yêu cầu hỗ trợ, mở chi tiết bằng popup và phản hồi cho
                khách hàng nhanh hơn.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <select
                value={statusFilter}
                onChange={(e) =>
                  handleChangeFilter(e.target.value as ComplaintStatus | "")
                }
                className="h-11 min-w-[190px] rounded-2xl border border-neutral-200 bg-white px-4 text-sm outline-none transition focus:border-neutral-950"
              >
                <option value="">Tất cả trạng thái</option>
                {statusOptions.map((status) => (
                  <option key={status.value} value={status.value}>
                    {status.label}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={loadComplaints}
                disabled={loading}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-2xl border border-neutral-200 bg-white px-4 text-sm font-semibold text-neutral-900 transition hover:bg-neutral-100 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <RefreshCcw
                  size={16}
                  className={loading ? "animate-spin" : ""}
                />
                Tải lại
              </button>
            </div>
          </div>

          <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
            <div className="rounded-3xl border border-neutral-100 bg-white p-4 shadow-sm">
              <p className="text-xs font-medium text-neutral-500">
                Tổng yêu cầu
              </p>
              <p className="mt-2 text-2xl font-bold text-neutral-950">
                {stats.total}
              </p>
            </div>
            <div className="rounded-3xl border border-amber-100 bg-amber-50 p-4 shadow-sm">
              <p className="text-xs font-medium text-amber-700">Chờ xử lý</p>
              <p className="mt-2 text-2xl font-bold text-amber-800">
                {stats.pending}
              </p>
            </div>
            <div className="rounded-3xl border border-blue-100 bg-blue-50 p-4 shadow-sm">
              <p className="text-xs font-medium text-blue-700">Đang xử lý</p>
              <p className="mt-2 text-2xl font-bold text-blue-800">
                {stats.processing}
              </p>
            </div>
            <div className="rounded-3xl border border-green-100 bg-green-50 p-4 shadow-sm">
              <p className="text-xs font-medium text-green-700">Đã kết thúc</p>
              <p className="mt-2 text-2xl font-bold text-green-800">
                {stats.done}
              </p>
            </div>
          </div>

          <section className="overflow-hidden rounded-3xl border border-neutral-100 bg-white shadow-sm">
            <div className="flex flex-col gap-3 border-b border-neutral-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="font-bold text-neutral-950">
                  Danh sách khiếu nại
                </h2>
                <p className="mt-1 text-xs text-neutral-500">
                  Bấm “Xem” để mở chi tiết trong popup, không cần kéo ngang.
                </p>
              </div>
              <span className="w-fit rounded-full bg-neutral-100 px-3 py-1 text-xs font-semibold text-neutral-600">
                {complaints.length} yêu cầu
              </span>
            </div>

            {loading ? (
              <div className="flex min-h-[360px] items-center justify-center text-sm text-neutral-500">
                Đang tải dữ liệu...
              </div>
            ) : complaints.length === 0 ? (
              <div className="flex min-h-[360px] flex-col items-center justify-center px-6 text-center">
                <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-neutral-100">
                  <MessageSquare size={24} className="text-neutral-500" />
                </div>
                <h3 className="font-bold text-neutral-950">
                  Chưa có khiếu nại nào
                </h3>
                <p className="mt-2 text-sm text-neutral-500">
                  Khi người dùng gửi khiếu nại, danh sách sẽ hiển thị tại đây.
                </p>
              </div>
            ) : (
              <>
                <div className="hidden lg:block">
                  <div className="grid grid-cols-[96px_minmax(0,1.5fr)_minmax(145px,0.8fr)_128px_120px_88px] bg-neutral-50 px-5 py-4 text-xs font-semibold uppercase tracking-wide text-neutral-500">
                    <div>Mã</div>
                    <div>Khiếu nại</div>
                    <div>Người gửi</div>
                    <div>Trạng thái</div>
                    <div>Ngày gửi</div>
                    <div className="text-right">Thao tác</div>
                  </div>

                  <div className="divide-y divide-neutral-100">
                    {complaints.map((item) => {
                      const createdAt = formatShortDate(item.createdAt);

                      return (
                        <div
                          key={item.id}
                          className="grid grid-cols-[96px_minmax(0,1.5fr)_minmax(145px,0.8fr)_128px_120px_88px] items-center px-5 py-4 text-sm transition hover:bg-neutral-50"
                        >
                          <div className="font-semibold text-neutral-900">
                            {shortId(item.id)}
                          </div>

                          <div className="min-w-0 pr-4">
                            <div className="flex min-w-0 items-start gap-3">
                              <div
                                className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl border ${targetClass(
                                  item.targetType,
                                )}`}
                              >
                                <TargetIcon targetType={item.targetType} />
                              </div>
                              <div className="min-w-0">
                                <p className="truncate font-semibold text-neutral-950">
                                  {item.title}
                                </p>
                                <p className="mt-1 truncate text-xs text-neutral-500">
                                  {targetTypeLabel(item.targetType)} ·{" "}
                                  {item.targetName || "Chưa có mã liên quan"}
                                </p>
                                <p className="mt-1 truncate text-xs text-neutral-400">
                                  {complaintTypeLabel(item.complaintType)}
                                </p>
                              </div>
                            </div>
                          </div>

                          <div className="min-w-0 pr-4">
                            <p className="truncate font-medium text-neutral-900">
                              {item.username || "—"}
                            </p>
                            <p className="mt-1 truncate text-xs text-neutral-500">
                              {contactText(item)}
                            </p>
                          </div>

                          <div>
                            <span
                              className={`inline-flex whitespace-nowrap rounded-full border px-3 py-1 text-xs font-semibold ${statusClass(
                                item.status,
                              )}`}
                            >
                              {statusLabel(item.status)}
                            </span>
                          </div>

                          <div className="text-neutral-500">
                            <p>{createdAt.time}</p>
                            <p className="text-xs">{createdAt.date}</p>
                          </div>

                          <div className="text-right">
                            <button
                              type="button"
                              onClick={() => openComplaintModal(item)}
                              className="inline-flex h-9 items-center gap-2 rounded-full bg-neutral-950 px-4 text-xs font-semibold text-white transition hover:bg-neutral-800"
                            >
                              <Eye size={14} />
                              Xem
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-3 p-4 lg:hidden">
                  {complaints.map((item) => {
                    const createdAt = formatShortDate(item.createdAt);

                    return (
                      <div
                        key={item.id}
                        className="rounded-2xl border border-neutral-100 bg-white p-4 shadow-sm"
                      >
                        <div className="mb-3 flex items-start justify-between gap-3">
                          <div>
                            <p className="text-xs font-semibold text-neutral-500">
                              {shortId(item.id)} · {createdAt.time}{" "}
                              {createdAt.date}
                            </p>
                            <h3 className="mt-1 font-bold text-neutral-950">
                              {item.title}
                            </h3>
                          </div>
                          <span
                            className={`inline-flex shrink-0 whitespace-nowrap rounded-full border px-3 py-1 text-xs font-semibold ${statusClass(
                              item.status,
                            )}`}
                          >
                            {statusLabel(item.status)}
                          </span>
                        </div>

                        <div className="space-y-2 text-sm text-neutral-600">
                          <p>
                            <span className="font-semibold text-neutral-900">
                              Người gửi:
                            </span>{" "}
                            {item.username || "—"}
                          </p>
                          <p className="truncate">
                            <span className="font-semibold text-neutral-900">
                              Liên quan:
                            </span>{" "}
                            {targetTypeLabel(item.targetType)} ·{" "}
                            {item.targetName || "Chưa có mã liên quan"}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => openComplaintModal(item)}
                          className="mt-4 inline-flex h-10 w-full items-center justify-center gap-2 rounded-full bg-neutral-950 px-4 text-sm font-semibold text-white transition hover:bg-neutral-800"
                        >
                          <Eye size={15} />
                          Xem chi tiết
                        </button>
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </section>
        </div>
      </div>

      {selected && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/40 p-3 backdrop-blur-sm sm:p-6">
          <div className="flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl">
            <div className="flex items-start justify-between gap-4 border-b border-neutral-100 px-5 py-4 sm:px-6">
              <div className="min-w-0">
                <div className="mb-2 flex flex-wrap items-center gap-2">
                  <span className="text-xs font-semibold text-neutral-500">
                    {shortId(selected.id)}
                  </span>
                  <span
                    className={`inline-flex whitespace-nowrap rounded-full border px-3 py-1 text-xs font-semibold ${statusClass(
                      selected.status,
                    )}`}
                  >
                    {statusLabel(selected.status)}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-1 text-xs font-semibold ${targetClass(
                      selected.targetType,
                    )}`}
                  >
                    <TargetIcon targetType={selected.targetType} />
                    {targetTypeLabel(selected.targetType)}
                  </span>
                </div>
                <h3 className="text-xl font-bold leading-7 text-neutral-950 sm:text-2xl">
                  {selected.title}
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setSelected(null)}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-neutral-200 text-neutral-500 transition hover:bg-neutral-100 hover:text-neutral-950"
                aria-label="Đóng chi tiết"
              >
                <X size={18} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6">
              <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_360px]">
                <div className="space-y-4">
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="rounded-2xl bg-neutral-50 p-4">
                      <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-neutral-400">
                        <UserRound size={15} />
                        Người gửi
                      </div>
                      <p className="font-semibold text-neutral-950">
                        {selected.username || "—"}
                      </p>
                      <div className="mt-2 space-y-1 text-sm text-neutral-500">
                        {selected.contactEmail && (
                          <p className="flex items-center gap-2 break-all">
                            <Mail size={14} className="shrink-0" />
                            {selected.contactEmail}
                          </p>
                        )}
                        {selected.contactPhone && (
                          <p className="flex items-center gap-2">
                            <Phone size={14} className="shrink-0" />
                            {selected.contactPhone}
                          </p>
                        )}
                        {!selected.contactEmail &&
                          !selected.contactPhone &&
                          "—"}
                      </div>
                    </div>

                    <div className="rounded-2xl bg-neutral-50 p-4">
                      <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-neutral-400">
                        <CalendarDays size={15} />
                        Thời gian
                      </div>
                      <p className="font-semibold text-neutral-950">
                        {formatDate(selected.createdAt)}
                      </p>
                      <p className="mt-1 text-sm text-neutral-500">
                        Cập nhật: {formatDate(selected.updatedAt)}
                      </p>
                    </div>
                  </div>

                  <div className="rounded-2xl border border-neutral-100 p-4">
                    <div className="mb-3 flex items-center justify-between gap-3">
                      <p className="font-semibold text-neutral-950">
                        Đối tượng liên quan
                      </p>
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${targetClass(
                          selected.targetType,
                        )}`}
                      >
                        <TargetIcon targetType={selected.targetType} />
                        {targetTypeLabel(selected.targetType)}
                      </span>
                    </div>
                    <p className="font-semibold text-neutral-900">
                      {selected.targetName || "Không có tên đối tượng"}
                    </p>
                    <p className="mt-1 break-all text-sm text-neutral-500">
                      Mã liên quan: {selected.targetId || "—"}
                    </p>
                    <p className="mt-3 rounded-xl bg-neutral-50 px-3 py-2 text-sm text-neutral-600">
                      Loại khiếu nại:{" "}
                      {complaintTypeLabel(selected.complaintType)}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-neutral-100 p-4">
                    <div className="mb-3 flex items-center gap-2 font-semibold text-neutral-950">
                      <FileText size={17} />
                      Nội dung khiếu nại
                    </div>
                    <p className="whitespace-pre-line rounded-2xl bg-neutral-50 p-4 text-sm leading-6 text-neutral-700">
                      {selected.content}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-neutral-100 p-4">
                    <p className="mb-3 font-semibold text-neutral-950">
                      Minh chứng
                    </p>
                    {selected.attachments?.length > 0 ? (
                      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                        {selected.attachments.map((url, index) => (
                          <a
                            key={url}
                            href={url}
                            target="_blank"
                            rel="noreferrer"
                            className="group overflow-hidden rounded-2xl border border-neutral-100 bg-neutral-50"
                          >
                            <div className="aspect-square overflow-hidden">
                              <img
                                src={url}
                                alt={`Minh chứng ${index + 1}`}
                                className="h-full w-full object-cover transition group-hover:scale-105"
                              />
                            </div>
                            <p className="px-3 py-2 text-center text-xs font-semibold text-neutral-600">
                              Mở ảnh {index + 1}
                            </p>
                          </a>
                        ))}
                      </div>
                    ) : (
                      <p className="rounded-2xl bg-neutral-50 p-4 text-sm text-neutral-500">
                        Người dùng chưa gửi minh chứng.
                      </p>
                    )}
                  </div>

                  {selected.adminReply && (
                    <div className="rounded-2xl border border-green-100 bg-green-50 p-4">
                      <p className="mb-2 font-semibold text-green-800">
                        Phản hồi hiện tại
                      </p>
                      <p className="whitespace-pre-line text-sm leading-6 text-green-700">
                        {selected.adminReply}
                      </p>
                    </div>
                  )}
                </div>

                <div className="h-fit rounded-3xl border border-neutral-100 bg-neutral-50 p-4 lg:sticky lg:top-0">
                  <h4 className="font-bold text-neutral-950">Cập nhật xử lý</h4>
                  <p className="mt-1 text-sm leading-6 text-neutral-500">
                    Chọn trạng thái và nhập phản hồi để người dùng theo dõi kết
                    quả xử lý.
                  </p>

                  <div className="mt-4 space-y-4">
                    <div>
                      <label className="mb-2 block text-sm font-semibold text-neutral-800">
                        Trạng thái xử lý
                      </label>
                      <select
                        value={newStatus}
                        onChange={(e) =>
                          setNewStatus(e.target.value as ComplaintStatus)
                        }
                        className="h-12 w-full rounded-2xl border border-neutral-200 bg-white px-4 text-sm outline-none transition focus:border-neutral-950"
                      >
                        {statusOptions.map((status) => (
                          <option key={status.value} value={status.value}>
                            {status.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-semibold text-neutral-800">
                        Phản hồi admin
                      </label>
                      <textarea
                        rows={7}
                        value={adminReply}
                        onChange={(e) => setAdminReply(e.target.value)}
                        placeholder="Nhập phản hồi cho khách hàng..."
                        className="w-full resize-none rounded-2xl border border-neutral-200 bg-white p-4 text-sm outline-none transition focus:border-neutral-950"
                      />
                    </div>

                    <button
                      type="button"
                      onClick={handleUpdateStatus}
                      disabled={updating}
                      className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-neutral-950 px-5 text-sm font-semibold text-white transition hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {updating ? "Đang cập nhật..." : "Cập nhật xử lý"}
                      <CheckCircle2 size={16} />
                    </button>

                    <div className="flex gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-3">
                      <AlertTriangle
                        size={17}
                        className="mt-0.5 shrink-0 text-amber-600"
                      />
                      <p className="text-xs leading-5 text-amber-700">
                        Khi chuyển sang Đã xử lý hoặc Từ chối, người dùng sẽ
                        không thể hủy khiếu nại nữa.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
