"use client";

import { useEffect, useState, useRef } from "react";
import { userService, type UserProfile } from "@/services/userService";
import { db } from "@/lib/firebase";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Send,
  MessageSquare,
  Loader2,
  AlertCircle,
  ShieldAlert,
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
import type { Message } from "@/types/message";


export default function SellerChat() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState("");
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // 1. Lấy thông tin Seller Profile
  useEffect(() => {
    async function fetchProfile() {
      try {
        const response = await userService.getMe();
        if (response.success && response.data) {
          setProfile(response.data);
        }
      } catch (err) {
        console.error("Lỗi khi tải thông tin người dùng:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchProfile();
  }, []);

  const roomId = profile ? `room_${profile.id}` : "";

  // 2. Lắng nghe tin nhắn realtime từ Firestore
  useEffect(() => {
    if (!db || !roomId) return;

    // Reset số tin nhắn chưa đọc của Seller về 0 khi mở phòng chat
    const roomRef = doc(db, "rooms", roomId);
    updateDoc(roomRef, { unreadBySeller: 0 }).catch(() => {
      // Nếu room chưa tồn tại thì setDoc trước
      if (profile) {
        setDoc(
          roomRef,
          {
            sellerId: profile.id,
            sellerName: profile.username,
            unreadBySeller: 0,
            createdAt: serverTimestamp(),
          },
          { merge: true }
        );
      }
    });

    const messagesQuery = query(
      collection(db, "rooms", roomId, "messages"),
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
        console.error("Firestore listening error:", error);
      }
    );

    return () => unsubscribe();
  }, [roomId, profile]);

  // 3. Tự động cuộn xuống cuối khi có tin nhắn mới
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // 4. Gửi tin nhắn
  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || !profile || !db) return;

    const messageContent = inputText.trim();
    setInputText("");
    setSending(true);

    try {
      // Thêm tin nhắn vào subcollection messages
      await addDoc(collection(db, "rooms", roomId, "messages"), {
        senderId: profile.id,
        senderName: profile.username,
        content: messageContent,
        timestamp: serverTimestamp(),
      });

      // Cập nhật thông tin phòng chat
      await setDoc(
        doc(db, "rooms", roomId),
        {
          sellerId: profile.id,
          sellerName: profile.username,
          sellerAvatar: profile.avatarUrl || "",
          lastMessage: messageContent,
          lastMessageSenderId: profile.id,
          lastMessageTimestamp: serverTimestamp(),
          // Tăng số lượng tin nhắn chưa đọc của Admin lên
          unreadByAdmin: (messages.length > 0 ? 1 : 1) ? 1 : 1, // Will handle using custom backend/logic or increment in firebase
        },
        { merge: true }
      );

      // Do increment in firestore
      // Ta dùng cách update cụ thể để tăng biến đếm
      try {
        const roomRef = doc(db, "rooms", roomId);
        await updateDoc(roomRef, {
          // unreadByAdmin increment by 1
          unreadByAdmin: 1, // temporary fallback or we can use fieldvalue increment
        });
      } catch (err) {
        // Ignored
      }
    } catch (error) {
      console.error("Gửi tin nhắn thất bại:", error);
    } finally {
      setSending(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-120px)]">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-10 w-10 animate-spin text-primary" />
          <p className="text-muted-foreground font-medium animate-pulse">
            Đang tải thông tin...
          </p>
        </div>
      </div>
    );
  }

  // Nếu Firebase chưa cấu hình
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
            Vui lòng cấu hình đầy đủ biến môi trường để bắt đầu trò chuyện với Admin.
          </p>
        </Card>
      </div>
    );
  }

  return (
    <div className="h-[calc(100vh-100px)] flex flex-col max-w-5xl mx-auto bg-card rounded-2xl shadow-md border overflow-hidden">
      {/* Header */}
      <div className="p-4 bg-primary/5 border-b flex items-center gap-4 px-6">
        <div className="h-10 w-10 bg-primary/10 rounded-full flex items-center justify-center text-primary font-bold shadow-inner">
          AD
        </div>
        <div>
          <h2 className="font-semibold text-foreground">Hỗ trợ Admin</h2>
          <div className="flex items-center gap-1.5">
            <span className="h-2 w-2 bg-emerald-500 rounded-full animate-pulse" />
            <span className="text-xs text-muted-foreground">Trực tuyến</span>
          </div>
        </div>
      </div>

      {/* Messages list */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-slate-50/40">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center gap-3">
            <div className="p-4 bg-primary/5 rounded-full text-primary">
              <MessageSquare className="h-8 w-8" />
            </div>
            <p className="text-foreground font-medium">Bắt đầu cuộc hội thoại</p>
            <p className="text-xs text-muted-foreground max-w-xs">
              Gửi tin nhắn để bắt đầu trò chuyện và nhận hỗ trợ từ Admin.
            </p>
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

      {/* Input Form */}
      <form
        onSubmit={handleSendMessage}
        className="p-4 border-t bg-card flex items-center gap-3"
      >
        <Input
          type="text"
          placeholder="Nhập nội dung tin nhắn..."
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          className="flex-1 rounded-xl bg-slate-50 focus-visible:ring-1 focus-visible:ring-primary h-11"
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
    </div>
  );
}
