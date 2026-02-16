import React from "react";

export function ChatWindow({
  currentChat,
  chatLog,
  user,
  typingStatus,
  onlineUserIds,
  message,
  onMessageChange,
  onSendMessage,
  onTypeEmit,
}) {
  return (
    <div className="flex-1 flex flex-col bg-[#efeae2]">
      {currentChat ? (
        <>
          <div className="bg-gray-100 p-3 border-b flex items-center gap-3 shadow-sm">
            <div className="w-10 h-10 rounded-full overflow-hidden bg-green-600 flex items-center justify-center text-white font-bold text-sm uppercase shrink-0">
              {currentChat.avatar ? (
                <img
                  src={currentChat.avatar}
                  alt=""
                  className="w-full h-full object-cover"
                />
              ) : (
                currentChat.username?.[0] ?? "?"
              )}
            </div>
            <div>
              <h3 className="font-bold text-sm text-gray-800">
                {currentChat.username}
              </h3>
              <p className="text-[11px] text-green-600 font-medium italic">
                {typingStatus ||
                  (onlineUserIds.has(String(currentChat._id))
                    ? "Online"
                    : "Offline")}
              </p>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-2">
            {chatLog.map((msg) => (
              <div
                key={msg._id ?? msg.message + msg.time}
                className={`max-w-[70%] p-2 px-3 rounded-lg text-sm shadow-sm relative ${
                  msg.author === user.username
                    ? "bg-[#dcf8c6] self-end rounded-tr-none"
                    : "bg-white self-start rounded-tl-none"
                }`}
              >
                <p className="pb-3 pr-4">{msg.message}</p>
                <div className="absolute bottom-1 right-2 flex items-center gap-1">
                  <span className="text-[9px] text-gray-500">{msg.time}</span>
                  {msg.author === user.username && (
                    <span
                      className={`font-bold ${
                        msg.status === 2 ? "text-blue-500" : "text-gray-400"
                      }`}
                    >
                      {msg.status === 2 ? "✓✓" : "✓"}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="bg-gray-100 p-4 flex gap-3 items-center">
            <input
              type="text"
              value={message}
              placeholder="Type a message..."
              className="flex-1 p-3 px-6 rounded-full outline-none text-sm bg-white shadow-sm"
              onChange={(e) => {
                onMessageChange(e.target.value);
                onTypeEmit(e.target.value.length > 0);
              }}
              onKeyPress={(e) => e.key === "Enter" && onSendMessage()}
            />
            <button
              onClick={onSendMessage}
              className="bg-green-600 text-white p-3 rounded-full hover:bg-green-700 shadow-md transition"
            >
              <svg
                viewBox="0 0 24 24"
                width="24"
                height="24"
                fill="currentColor"
              >
                <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"></path>
              </svg>
            </button>
          </div>
        </>
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center text-gray-400 gap-2">
          <div className="w-24 h-24 bg-gray-200 rounded-full flex items-center justify-center mb-4">
            <svg
              viewBox="0 0 24 24"
              width="48"
              height="48"
              fill="#b1b3b5"
            >
              <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"></path>
            </svg>
          </div>
          <h3 className="text-xl font-medium text-gray-600">
            EchoMessenger - Real-time Chat
          </h3>
          <p className="text-sm">
            Select a user on the left to start chatting.
          </p>
        </div>
      )}
    </div>
  );
}
