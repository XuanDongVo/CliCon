export type ComplaintTargetType = "ORDER" | "AUCTION_SESSION" | "OTHER";

export type ComplaintType =
  | "PRODUCT_NOT_AS_DESCRIBED"
  | "PRODUCT_DAMAGED"
  | "AUCTION_BID_PROBLEM"
  | "AUCTION_RESULT_PROBLEM"
  | "PAYMENT_PROBLEM"
  | "SHIPPING_PROBLEM"
  | "SELLER_NO_RESPONSE"
  | "OTHER";

export type ComplaintStatus =
  | "PENDING"
  | "PROCESSING"
  | "RESOLVED"
  | "REJECTED"
  | "CANCELLED";

export interface CreateComplaintPayload {
  targetType: ComplaintTargetType;
  complaintType: ComplaintType;
  targetId?: string;
  title: string;
  content: string;
  contactEmail?: string;
  contactPhone?: string;
}

export interface UpdateComplaintStatusPayload {
  status: ComplaintStatus;
  adminReply?: string;
}

export interface ComplaintResponse {
  id: string;
  userId: string;
  username: string;
  targetType: ComplaintTargetType;
  targetId: string | null;
  targetName: string | null;
  complaintType: ComplaintType;
  status: ComplaintStatus;
  title: string;
  content: string;
  contactEmail: string | null;
  contactPhone: string | null;
  adminReply: string | null;
  attachments: string[];
  createdAt: string;
  updatedAt: string | null;
}

export interface SpringPage<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
  first: boolean;
  last: boolean;
  empty: boolean;
}
