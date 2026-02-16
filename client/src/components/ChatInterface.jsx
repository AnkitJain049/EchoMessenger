import React from "react";
import { Navbar } from "./Navbar";
import { Sidebar } from "./Sidebar";
import { ChatWindow } from "./ChatWindow";

export function ChatInterface({
  user,
  searchTerm,
  onSearchChange,
  onProfileClick,
  onLogout,
  filteredUsers,
  currentChat,
  onlineUserIds,
  onSelectUser,
  chatLog,
  typingStatus,
  message,
  onMessageChange,
  onSendMessage,
  onTypeEmit,
}) {
  return (
    <div className="flex flex-col h-screen bg-[#dadbd3]">
      <Navbar
        user={user}
        searchTerm={searchTerm}
        onSearchChange={onSearchChange}
        onProfileClick={onProfileClick}
        onLogout={onLogout}
      />

      <div className="flex flex-1 overflow-hidden p-0 md:p-4 justify-center">
        <div className="flex w-full max-w-6xl bg-white shadow-2xl rounded-none md:rounded-lg overflow-hidden border border-gray-300">
          <Sidebar
            filteredUsers={filteredUsers}
            currentChat={currentChat}
            onlineUserIds={onlineUserIds}
            onSelectUser={onSelectUser}
          />

          <ChatWindow
            currentChat={currentChat}
            chatLog={chatLog}
            user={user}
            typingStatus={typingStatus}
            onlineUserIds={onlineUserIds}
            message={message}
            onMessageChange={onMessageChange}
            onSendMessage={onSendMessage}
            onTypeEmit={onTypeEmit}
          />
        </div>
      </div>
    </div>
  );
}
