import React from "react";

export function Navbar({
  user,
  searchTerm,
  onSearchChange,
  onProfileClick,
  onLogout,
}) {
  return (
    <nav className="bg-[#075e54] text-white p-3 px-6 flex justify-between items-center shadow-lg">
      <div className="flex items-center gap-4">
        <h1 className="text-lg font-bold">EchoMessenger</h1>
        <input
          type="text"
          placeholder="Search users..."
          className="bg-[#128c7e] text-white text-sm rounded-full py-2 px-6 outline-none w-64 placeholder-gray-200"
          value={searchTerm}
          onChange={(e) => onSearchChange(e.target.value)}
        />
      </div>
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={onProfileClick}
          className="flex items-center gap-2 hover:opacity-90 transition"
        >
          <div className="w-9 h-9 rounded-full overflow-hidden bg-green-200 flex items-center justify-center text-green-800 font-bold text-sm">
            {user.avatar ? (
              <img src={user.avatar} alt="" className="w-full h-full object-cover" />
            ) : (
              (user.username?.[0] ?? "?").toUpperCase()
            )}
          </div>
          <span className="text-sm font-semibold">@{user.username}</span>
        </button>
        <button
          onClick={onLogout}
          className="bg-red-500 text-white px-3 py-1.5 rounded text-xs font-bold hover:bg-red-600 transition"
        >
          Logout
        </button>
      </div>
    </nav>
  );
}
