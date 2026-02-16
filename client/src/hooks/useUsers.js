import { useState, useEffect } from "react";
import { getCachedUsers, setCachedUsers } from "../db";
import { API_ENDPOINTS } from "../config/api";

/**
 * Custom hook for managing users list and online status
 */
export function useUsers(isLoggedIn, user) {
  const [allUsers, setAllUsers] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [onlineUserIds, setOnlineUserIds] = useState(new Set());

  // Load users from cache and API
  useEffect(() => {
    if (!isLoggedIn || !user) return;
    (async () => {
      const cached = await getCachedUsers();
      if (cached.length) setAllUsers(cached);
      try {
        const res = await fetch(API_ENDPOINTS.AUTH.ALL_USERS(user.id));
        const data = await res.json();
        await setCachedUsers(data);
        setAllUsers(data);
      } catch {
        // keep cached list on network error
      }
    })();
  }, [isLoggedIn, user]);

  const filteredUsers = allUsers.filter((u) =>
    u.username.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const addOnlineUser = (userId) => {
    if (userId)
      setOnlineUserIds((prev) => new Set([...prev, userId]));
  };

  const removeOnlineUser = (userId) => {
    if (userId) {
      setOnlineUserIds((prev) => {
        const next = new Set(prev);
        next.delete(userId);
        return next;
      });
    }
  };

  const setOnlineUsers = (userIds) => {
    setOnlineUserIds(new Set(userIds || []));
  };

  const clearUsers = () => {
    setAllUsers([]);
    setOnlineUserIds(new Set());
    setSearchTerm("");
  };

  return {
    allUsers,
    setAllUsers,
    searchTerm,
    setSearchTerm,
    onlineUserIds,
    setOnlineUserIds,
    filteredUsers,
    addOnlineUser,
    removeOnlineUser,
    setOnlineUsers,
    clearUsers,
  };
}
