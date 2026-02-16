import { useRef, useEffect } from "react";
import io from "socket.io-client";
import { putMessages, putMessage, markRoomMessagesSeen } from "../db";
import { API_ENDPOINTS } from "../config/api";

/**
 * Custom hook for Socket.IO connection and event handling
 */
export function useSocket({
  onMessagesLoaded,
  onMessageReceived,
  onMessagesSeen,
  onTyping,
  onUsersOnlineList,
  onUserOnline,
  onUserOffline,
  userRef,
  currentRoomRef,
}) {
  const socket = useRef(null);

  const connectSocket = (token) => {
    socket.current = io(API_ENDPOINTS.SOCKET.URL, {
      auth: { token },
    });

    // History Loader
    socket.current.on("load_messages", async (history) => {
      await putMessages(history);
      onMessagesLoaded(history);
    });

    // Real-time Incoming Message
    socket.current.on("receive_message", async (data) => {
      await putMessage(data);
      onMessageReceived(data);
      if (
        data.author !== userRef.current?.username &&
        data.room === currentRoomRef.current
      ) {
        socket.current.emit("mark_as_seen", { room: data.room });
      }
    });

    // Real-time Tick Update
    socket.current.on("messages_seen", ({ room: seenRoom }) => {
      const myUsername = userRef.current?.username;
      const isViewingThisRoom = currentRoomRef.current === seenRoom;
      queueMicrotask(() => {
        onMessagesSeen(seenRoom, myUsername, isViewingThisRoom);
      });
      markRoomMessagesSeen(seenRoom).catch(() => {});
    });

    // Typing Indicator
    socket.current.on("display_typing", (data) => {
      onTyping(data);
    });

    // Online status
    socket.current.on("users_online_list", ({ userIds }) => {
      onUsersOnlineList(userIds || []);
    });
    socket.current.on("user_online", ({ userId }) => {
      onUserOnline(userId);
    });
    socket.current.on("user_offline", ({ userId }) => {
      onUserOffline(userId);
    });
  };

  const disconnectSocket = () => {
    if (socket.current) {
      socket.current.disconnect();
      socket.current = null;
    }
  };

  return {
    socket,
    connectSocket,
    disconnectSocket,
  };
}
