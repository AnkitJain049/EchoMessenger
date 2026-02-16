import { useEffect, useRef } from "react";
import { useAuth } from "./hooks/useAuth";
import { useSocket } from "./hooks/useSocket";
import { useChat } from "./hooks/useChat";
import { useProfile } from "./hooks/useProfile";
import { useUsers } from "./hooks/useUsers";
import { LoginForm } from "./components/LoginForm";
import { ProfilePage } from "./components/ProfilePage";
import { ChatInterface } from "./components/ChatInterface";
import { clearAll } from "./db";

function App() {
  // --- Custom Hooks ---
  const auth = useAuth();
  const chat = useChat();
  const profile = useProfile();
  const users = useUsers(auth.isLoggedIn, auth.user);

  // --- Refs for Socket handlers ---
  const userRef = useRef(null);
  const currentRoomRef = useRef("");

  // Keep refs in sync
  useEffect(() => {
    userRef.current = auth.user;
  }, [auth.user]);

  useEffect(() => {
    currentRoomRef.current = chat.room;
  }, [chat.room]);

  // --- Socket Connection ---
  const { socket, connectSocket, disconnectSocket } = useSocket({
    onMessagesLoaded: chat.loadMessages,
    onMessageReceived: chat.addMessage,
    onMessagesSeen: chat.markMessagesSeen,
    onTyping: (data) => chat.setTypingStatus(data.isTyping ? `${data.username} is typing...` : ""),
    onUsersOnlineList: users.setOnlineUsers,
    onUserOnline: users.addOnlineUser,
    onUserOffline: users.removeOnlineUser,
    userRef,
    currentRoomRef,
  });

  // --- 1. Persistence Check on Mount ---
  useEffect(() => {
    const token = auth.checkPersistence();
    if (token) {
      connectSocket(token);
    }
  }, []);

  // --- 3. Handle Logout ---
  const handleLogout = async () => {
    await clearAll();
    await auth.handleLogout();
    disconnectSocket();
    users.clearUsers();
    chat.clearChat();
  };

  // --- 4. Handle Start Chat ---
  const handleStartChat = async (targetUser) => {
    await chat.startChat(socket, auth.user, targetUser, currentRoomRef);
  };

  // --- 5. Handle Send Message ---
  const handleSendMessage = () => {
    chat.sendMessage(socket);
  };

  // --- 6. Handle Profile Save ---
  const handleSaveProfile = async (e) => {
    await profile.handleSaveProfile(e, auth.user, auth.setUser);
  };

  // --- UI RENDER: LOGIN / SIGN UP ---
  if (!auth.isLoggedIn) {
    return (
      <LoginForm
        authMode={auth.authMode}
        switchMode={(mode) => {
          auth.setAuthMode(mode);
          auth.clearAuthForm();
        }}
        handleLogin={async (e) => {
          const result = await auth.handleLogin(e);
          if (result?.success) {
            connectSocket(result.token);
          }
        }}
        handleSignUp={async (e) => {
          const result = await auth.handleSignUp(e);
          if (result?.success) {
            connectSocket(result.token);
          }
        }}
        authMessage={auth.authMessage}
        email={auth.email}
        setEmail={auth.setEmail}
        password={auth.password}
        setPassword={auth.setPassword}
        name={auth.name}
        setName={auth.setName}
        verifyPassword={auth.verifyPassword}
        setVerifyPassword={auth.setVerifyPassword}
      />
    );
  }

  // --- UI RENDER: PROFILE PAGE ---
  if (profile.showProfilePage) {
    return (
      <ProfilePage
        user={auth.user}
        profileName={profile.profileName}
        setProfileName={profile.setProfileName}
        profilePhotoPreview={profile.profilePhotoPreview}
        profileMessage={profile.profileMessage}
        profileSaving={profile.profileSaving}
        onClose={profile.closeProfile}
        onSave={handleSaveProfile}
        onPhotoChange={profile.handlePhotoChange}
      />
    );
  }

  // --- UI RENDER: CHAT INTERFACE ---
  return (
    <ChatInterface
      user={auth.user}
      searchTerm={users.searchTerm}
      onSearchChange={users.setSearchTerm}
      onProfileClick={() => profile.openProfile(auth.user)}
      onLogout={handleLogout}
      filteredUsers={users.filteredUsers}
      currentChat={chat.currentChat}
      onlineUserIds={users.onlineUserIds}
      onSelectUser={handleStartChat}
      chatLog={chat.chatLog}
      typingStatus={chat.typingStatus}
      message={chat.message}
      onMessageChange={chat.setMessage}
      onSendMessage={handleSendMessage}
      onTypeEmit={(isTyping) => {
        if (socket.current) {
          socket.current.emit("typing", { room: chat.room, isTyping });
        }
      }}
    />
  );
}

export default App;