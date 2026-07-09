"use client";

import { useEffect, useState, useRef } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { apiClient } from "@/lib/api-client";
import { userService, type UserProfile } from "@/services/userService";
import { db } from "@/lib/firebase";
import {
  Send,
  MessageSquare,
  Loader2,
  AlertCircle,
  Search,
  User,
  ShieldAlert,
  Plus,
} from "lucide-react";
import {
  collection,
  doc,
  addDoc,
  setDoc,
  updateDoc,
  onSnapshot,
  query,
  orderBy,
  serverTimestamp,
} from "firebase/firestore";
import type { ChatRoom, Message, ApprovedSeller } from "@/types/message";


export default function AdminInbox() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [rooms, setRooms] = useState<ChatRoom[]>([]);
  const [approvedSellers, setApprovedSellers] = useState<ApprovedSeller[]>([]);
  const [activeRoomId, setActiveRoomId] = useState<string>("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState("");
  const [sending, setSending] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [showSellerList, setShowSellerList] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // 1. Lấy thông tin Admin Profile và danh sách Seller đã duyệt
  useEffect(() => {
    async function initData() {
      try {
        const [meRes, sellerRes] = await Promise.all([
          userService.getMe(),
          apiClient.get("/admin/seller-approvals", {
            params: { status: "APPROVED" },
          }),
        ]);

        if (meRes.success && meRes.data) {
          setProfile(meRes.data);
        }
        if (sellerRes.data && sellerRes.data.success) {
          setApprovedSellers(sellerRes.data.data);
        }
      } catch (err) {
        console.error("Lỗi khi tải thông tin khởi tạo:", err);
      } finally {
        setLoading(false);
      }
    }
    initData();
  }, []);

  // 2. Lắng nghe danh sách phòng chat realtime từ Firestore
  useEffect(() => {
    if (!db) return;

    const roomsQuery = query(
      collection(db, "rooms"),
      orderBy("lastMessageTimestamp", "desc")
    );

    const unsubscribe = onSnapshot(
      roomsQuery,
      (snapshot) => {
        const loadedRooms: ChatRoom[] = [];
        snapshot.forEach((doc) => {
          const data = doc.data();
          loadedRooms.push({
            id: doc.id,
            sellerId: data.sellerId,
            sellerName: data.sellerName,
            sellerAvatar: data.sellerAvatar,
            lastMessage: data.lastMessage || "",
            lastMessageSenderId: data.lastMessageSenderId || "",
            lastMessageTimestamp: data.lastMessageTimestamp,
            unreadByAdmin: data.unreadByAdmin || 0,
          });
        });
        setRooms(loadedRooms);
      },
      (error) => {
        console.error("Firestore listening error (rooms):", error);
      }
    );

    return () => unsubscribe();
  }, []);

  // 3. Lắng nghe tin nhắn trong phòng chat được chọn
  useEffect(() => {
    if (!db || !activeRoomId) {
      setMessages([]);
      return;
    }

    // Reset số tin nhắn chưa đọc đối với Admin
    const roomRef = doc(db, "rooms", activeRoomId);
    updateDoc(roomRef, { unreadByAdmin: 0 }).catch(console.error);

    const messagesQuery = query(
      collection(db, "rooms", activeRoomId, "messages"),
      orderBy("timestamp", "asc")
    );

    const unsubscribe = onSnapshot(
      messagesQuery,
      (snapshot) => {
        const loadedMessages: Message[] = [];
        snapshot.forEach((doc) => {
          const data = doc.data();
          loadedMessages.push({
            id: doc.id,
            senderId: data.senderId,
            senderName: data.senderName,
            content: data.content,
            timestamp: data.timestamp,
          });
        });
        setMessages(loadedMessages);
      },
      (error) => {
        console.error("Firestore listening error (messages):", error);
      }
    );

    return () => unsubscribe();
  }, [activeRoomId]);

  // 4. Tự động cuộn xuống cuối
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // 5. Gửi tin nhắn từ Admin
  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || !profile || !db || !activeRoomId) return;

    const messageContent = inputText.trim();
    setInputText("");
    setSending(true);

    try {
      // Thêm tin nhắn vào subcollection
      await addDoc(collection(db, "rooms", activeRoomId, "messages"), {
        senderId: profile.id,
        senderName: "Admin",
        content: messageContent,
        timestamp: serverTimestamp(),
      });

      // Cập nhật thông tin phòng chat
      await updateDoc(doc(db, "rooms", activeRoomId), {
        lastMessage: messageContent,
        lastMessageSenderId: profile.id,
        lastMessageTimestamp: serverTimestamp(),
        unreadBySeller: 1, // Đánh dấu chưa đọc cho Seller
      });
    } catch (err) {
      console.error("Admin gửi tin nhắn thất bại:", err);
    } finally {
      setSending(false);
    }
  };

  // 6. Bắt đầu chat với một Seller mới (được duyệt)
  const handleStartChatWithSeller = async (seller: ApprovedSeller) => {
    if (!db) return;
    const roomId = `room_${seller.userId}`;

    try {
      // Khởi tạo document phòng chat nếu chưa có
      await setDoc(
        doc(db, "rooms", roomId),
        {
          sellerId: seller.userId,
          sellerName: seller.username,
          unreadByAdmin: 0,
          unreadBySeller: 0,
          createdAt: serverTimestamp(),
          lastMessageTimestamp: serverTimestamp(),
        },
        { merge: true }
      );
      setActiveRoomId(roomId);
      setShowSellerList(false);
    } catch (err) {
      console.error("Khởi tạo phòng chat thất bại:", err);
    }
  };

  // Tìm kiếm phòng chat / seller theo tên
  const filteredRooms = rooms.filter((r) =>
    r.sellerName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredApprovedSellers = approvedSellers.filter(
    (s) =>
      s.username.toLowerCase().includes(searchTerm.toLowerCase()) &&
      !rooms.some((r) => r.sellerId === s.userId)
  );

  const activeRoom = rooms.find((r) => r.id === activeRoomId);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-120px)]">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-10 w-10 animate-spin text-primary" />
          <p className="text-muted-foreground font-medium animate-pulse">
            Đang tải dữ liệu inbox...
          </p>
        </div>
      </div>
    );
  }

  if (!db) {
    return (
      <div className="max-w-2xl mx-auto mt-10">
        <Card className="p-8 border-red-200 bg-red-50/50 shadow-lg rounded-2xl flex flex-col items-center text-center gap-4">
          <div className="p-4 bg-red-100 rounded-full text-red-600">
            <ShieldAlert className="h-12 w-12" />
          </div>
          <h2 className="text-2xl font-bold text-red-700">Firebase chưa được cấu hình</h2>
          <p className="text-red-600 max-w-md text-sm leading-relaxed">
            Chức năng Chat trực tuyến yêu cầu cấu hình các tham số Firebase trong file{" "}
            <code className="bg-red-100 px-2 py-1 rounded font-mono text-xs">fe/.env.local</code>. 
            Vui lòng cấu hình đầy đủ biến môi trường để bắt đầu quản trị các tin nhắn của người bán.
          </p>
        </Card>
      </div>
    );
  }

  return (
    <div className="h-[calc(100vh-120px)] flex bg-card rounded-2xl shadow-md border overflow-hidden">
      {/* Cột bên trái: Danh sách phòng chat */}
      <div className="w-80 border-r flex flex-col bg-white">
        <div className="p-4 border-b flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-foreground">Tin nhắn</h2>
            <Button
              size="icon"
              variant={showSellerList ? "secondary" : "default"}
              onClick={() => setShowSellerList(!showSellerList)}
              title="Nhắn tin với người bán mới"
              className="h-8 w-8 rounded-lg"
            >
              <Plus className="h-4 w-4" />
            </Button>
          </div>
          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder={showSellerList ? "Tìm người bán mới..." : "Tìm cuộc trò chuyện..."}
              className="pl-9 h-9 rounded-xl bg-slate-50 border-none focus-visible:ring-1 focus-visible:ring-primary"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {showSellerList ? (
            // Danh sách người bán đã duyệt chưa nhắn tin
            <div>
              <p className="text-[11px] font-bold text-muted-foreground uppercase tracking-widest px-3 mb-2">
                Bắt đầu chat với Seller đã duyệt
              </p>
              {filteredApprovedSellers.length === 0 ? (
                <p className="text-xs text-muted-foreground p-3 text-center">
                  Không tìm thấy người bán phù hợp
                </p>
              ) : (
                filteredApprovedSellers.map((seller) => (
                  <button
                    key={seller.id}
                    onClick={() => handleStartChatWithSeller(seller)}
                    className="w-full text-left p-3 rounded-xl hover:bg-slate-50 transition-colors flex items-center gap-3"
                  >
                    <div className="h-9 w-9 bg-primary/10 rounded-full flex items-center justify-center text-primary font-bold">
                      {seller.username.slice(0, 2).toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm truncate text-foreground">
                        {seller.username}
                      </p>
                      <p className="text-xs text-muted-foreground truncate">
                        {seller.email}
                      </p>
                    </div>
                  </button>
                ))
              )}
            </div>
          ) : (
            // Danh sách phòng chat đang hoạt động
            <div>
              {filteredRooms.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-10 text-center gap-2">
                  <MessageSquare className="h-8 w-8 text-muted-foreground/50" />
                  <p className="text-xs text-muted-foreground">Chưa có tin nhắn nào</p>
                </div>
              ) : (
                filteredRooms.map((room) => {
                  const isActive = room.id === activeRoomId;
                  return (
                    <button
                      key={room.id}
                      onClick={() => {
                        setActiveRoomId(room.id);
                        setShowSellerList(false);
                      }}
                      className={`w-full text-left p-3 rounded-xl transition-all duration-200 flex items-center gap-3 ${
                        isActive
                          ? "bg-primary/10 text-primary shadow-sm"
                          : "hover:bg-slate-50 text-foreground"
                      }`}
                    >
                      <div className="h-10 w-10 bg-primary/10 rounded-full flex items-center justify-center text-primary font-bold relative flex-shrink-0">
                        {room.sellerName.slice(0, 2).toUpperCase()}
                        {room.unreadByAdmin > 0 && (
                          <span className="absolute -top-1 -right-1 bg-destructive text-destructive-foreground text-[10px] font-bold h-4 w-4 rounded-full flex items-center justify-center animate-bounce shadow">
                            {room.unreadByAdmin}
                          </span>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex justify-between items-baseline">
                          <p className={`text-sm truncate font-semibold ${isActive ? "text-primary" : "text-slate-700"}`}>
                            {room.sellerName}
                          </p>
                          <span className="text-[10px] text-muted-foreground">
                            {room.lastMessageTimestamp?.seconds
                              ? new Date(room.lastMessageTimestamp.seconds * 1000).toLocaleDateString([], {
                                  month: "numeric",
                                  day: "numeric",
                                })
                              : ""}
                          </span>
                        </div>
                        <p className={`text-xs truncate ${room.unreadByAdmin > 0 ? "font-bold text-foreground" : "text-muted-foreground"}`}>
                          {room.lastMessage || "Chưa có tin nhắn"}
                        </p>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          )}
        </div>
      </div>

      {/* Cột bên phải: Khung chat */}
      <div className="flex-1 flex flex-col bg-slate-50/20">
        {activeRoomId && activeRoom ? (
          <>
            {/* Header phòng chat */}
            <div className="p-4 bg-white border-b flex items-center justify-between px-6">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 bg-primary/10 rounded-full flex items-center justify-center text-primary font-bold shadow-inner">
                  {activeRoom.sellerName.slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <h3 className="font-semibold text-foreground">{activeRoom.sellerName}</h3>
                  <span className="text-xs text-muted-foreground">Kênh hỗ trợ Seller</span>
                </div>
              </div>
            </div>

            {/* Tin nhắn */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-slate-50/40">
              {messages.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center gap-2 text-muted-foreground">
                  <MessageSquare className="h-6 w-6" />
                  <p className="text-sm">Chưa có nội dung trò chuyện</p>
                  <p className="text-xs">Gửi tin nhắn đầu tiên để kết nối với người bán.</p>
                </div>
              ) : (
                messages.map((msg) => {
                  const isMe = msg.senderId === profile?.id;
                  return (
                    <div
                      key={msg.id}
                      className={`flex ${isMe ? "justify-end" : "justify-start"}`}
                    >
                      <div
                        className={`flex flex-col max-w-[70%] ${
                          isMe ? "items-end" : "items-start"
                        }`}
                      >
                        <div
                          className={`px-4 py-2.5 rounded-2xl text-sm shadow-sm ${
                            isMe
                              ? "bg-primary text-primary-foreground rounded-tr-none"
                              : "bg-white border text-foreground rounded-tl-none"
                          }`}
                        >
                          {msg.content}
                        </div>
                        <span className="text-[10px] text-muted-foreground mt-1 px-1">
                          {msg.timestamp?.seconds
                            ? new Date(msg.timestamp.seconds * 1000).toLocaleTimeString([], {
                                hour: "2-digit",
                                minute: "2-digit",
                              })
                            : "Đang gửi..."}
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Nhập liệu */}
            <form
              onSubmit={handleSendMessage}
              className="p-4 border-t bg-white flex items-center gap-3"
            >
              <Input
                type="text"
                placeholder="Nhập phản hồi tin nhắn..."
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                className="flex-1 rounded-xl bg-slate-50 border-none focus-visible:ring-1 focus-visible:ring-primary h-11"
              />
              <Button
                type="submit"
                disabled={sending || !inputText.trim()}
                className="rounded-xl px-5 h-11 flex items-center gap-2"
              >
                {sending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <>
                    <span>Gửi</span>
                    <Send className="h-4 w-4" />
                  </>
                )}
              </Button>
            </form>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-8 gap-3">
            <div className="p-4 bg-primary/5 rounded-full text-primary">
              <MessageSquare className="h-10 w-10 animate-bounce" />
            </div>
            <h3 className="text-lg font-bold text-foreground">Chưa chọn cuộc hội thoại nào</h3>
            <p className="text-sm text-muted-foreground max-w-sm">
              Chọn một cuộc hội thoại ở danh sách bên trái hoặc nhấn nút "+" để tạo hội thoại mới với người bán đã được phê duyệt.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
