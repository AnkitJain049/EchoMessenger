import React from "react";

export function Sidebar({
  filteredUsers,
  currentChat,
  onlineUserIds,
  onSelectUser,
}) {
  return (
    <div className="w-1/3 border-r border-gray-300 flex flex-col bg-white">
      <div className="bg-gray-100 p-4 font-bold text-gray-700 border-b">
        Recent Chats
      </div>
      <div className="overflow-y-auto flex-1">
        {filteredUsers.map((u) => (
          <div
            key={u._id}
            onClick={() => onSelectUser(u)}
            className={`p-4 border-b hover:bg-gray-50 cursor-pointer flex items-center gap-3 transition ${
              currentChat?._id === u._id
                ? "bg-gray-100 border-l-4 border-green-500"
                : ""
            }`}
          >
            <div className="w-12 h-12 rounded-full overflow-hidden bg-green-100 flex items-center justify-center text-green-800 font-bold uppercase shrink-0">
              {u.avatar ? (
                <img
                  src={u.avatar}
                  alt=""
                  className="w-full h-full object-cover"
                />
              ) : (
                u.username?.[0] ?? "?"
              )}
            </div>
            <div className="flex-1">
              <h4 className="font-bold text-sm text-gray-900">
                {u.username}
              </h4>
              <p
                className={`text-[11px] ${
                  onlineUserIds.has(String(u._id))
                    ? "text-green-600 font-medium"
                    : "text-gray-500"
                }`}
              >
                {onlineUserIds.has(String(u._id)) ? "Online" : "Offline"}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
