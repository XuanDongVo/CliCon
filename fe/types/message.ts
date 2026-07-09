export interface ChatRoom {
  id: string;
  sellerId: string;
  sellerName: string;
  sellerAvatar?: string;
  lastMessage: string;
  lastMessageSenderId: string;
  lastMessageTimestamp: any;
  unreadByAdmin: number;
}

export interface Message {
  id: string;
  senderId: string;
  senderName: string;
  content: string;
  timestamp: any;
}

export interface ApprovedSeller {
  id: string;
  userId: string;
  username: string;
  email: string;
  status: string;
}
