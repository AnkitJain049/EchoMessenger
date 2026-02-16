import { useState } from "react";
import { getMessagesForRoom } from "../db";

/**
 * Custom hook for chat logic and state management
 */
export function useChat() {
  const [currentChat, setCurrentChat] = useState(null);
  const [room, setRoom] = useState("");
  const [message, setMessage] = useState("");
  const [chatLog, setChatLog] = useState([]);
  const [typingStatus, setTypingStatus] = useState("");

  const startChat = async (socket, user, targetUser, currentRoomRef) => {
    const roomId = [user.id, targetUser._id].sort().join("_");
    currentRoomRef.current = roomId;
    setRoom(roomId);
    setCurrentChat(targetUser);
    const cached = await getMessagesForRoom(roomId);
    setChatLog(cached);
    socket.current.emit("join_room", roomId);
  };

  const sendMessage = (socket) => {
    if (message.trim() !== "" && room !== "") {
      socket.current.emit("send_message", { message, room });
      setMessage("");
      socket.current.emit("typing", { room, isTyping: false });
    }
  };

  const handleTyping = (socket, isTyping) => {
    setMessage((prev) => (isTyping ? prev : prev)); // Update happens via onChange
    socket.current.emit("typing", { room, isTyping });
  };

  const loadMessages = (history) => {
    setChatLog(history);
  };

  const addMessage = (data) => {
    setChatLog((prev) => [...prev, data]);
  };

  const markMessagesSeen = (seenRoom, myUsername, isViewingThisRoom) => {
    setChatLog((prevLog) =>
      prevLog.map((msg) => {
        if (msg.author !== myUsername) return msg;
        const inSeenRoom = isViewingThisRoom || msg.room === seenRoom;
        return inSeenRoom ? { ...msg, status: 2 } : msg;
      })
    );
  };

  const clearChat = () => {
    setCurrentChat(null);
    setRoom("");
    setMessage("");
    setChatLog([]);
    setTypingStatus("");
  };

  return {
    currentChat,
    setCurrentChat,
    room,
    setRoom,
    message,
    setMessage,
    chatLog,
    setChatLog,
    typingStatus,
    setTypingStatus,
    startChat,
    sendMessage,
    handleTyping,
    loadMessages,
    addMessage,
    markMessagesSeen,
    clearChat,
  };
}
