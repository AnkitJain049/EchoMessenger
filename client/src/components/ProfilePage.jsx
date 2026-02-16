import React from "react";

export function ProfilePage({
  user,
  profileName,
  setProfileName,
  profilePhotoPreview,
  profileMessage,
  profileSaving,
  onClose,
  onSave,
  onPhotoChange,
}) {
  return (
    <div className="flex flex-col h-screen bg-[#dadbd3]">
      <nav className="bg-[#075e54] text-white p-3 px-6 flex justify-between items-center shadow-lg">
        <button
          type="button"
          onClick={onClose}
          className="text-white hover:opacity-90 flex items-center gap-2"
        >
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M19 12H5M12 19l-7-7 7-7" />
          </svg>
          Back
        </button>
        <h1 className="text-lg font-bold">Profile</h1>
        <div className="w-20" />
      </nav>
      <div className="flex-1 overflow-auto p-6 flex justify-center items-start">
        <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-md border border-gray-200">
          <form onSubmit={onSave} className="flex flex-col items-center gap-6">
            <div className="relative">
              <label htmlFor="profile-photo" className="block cursor-pointer">
                <div className="w-32 h-32 rounded-full overflow-hidden bg-green-100 flex items-center justify-center text-green-700 text-4xl font-bold border-4 border-green-200">
                  {profilePhotoPreview ? (
                    <img
                      src={profilePhotoPreview}
                      alt="Profile"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    (user?.username?.[0] ?? "?").toUpperCase()
                  )}
                </div>
                <span className="absolute bottom-0 right-0 bg-green-600 text-white rounded-full p-2 shadow">
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                    <circle cx="12" cy="13" r="4" />
                  </svg>
                </span>
              </label>
              <input
                id="profile-photo"
                type="file"
                accept="image/*"
                className="hidden"
                onChange={onPhotoChange}
              />
            </div>
            <div className="w-full">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Name
              </label>
              <input
                type="text"
                value={profileName}
                onChange={(e) => setProfileName(e.target.value)}
                className="w-full p-3 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-green-500"
                placeholder="Your name"
              />
            </div>
            {profileMessage && (
              <div
                className={`w-full px-4 py-3 rounded-lg text-sm ${
                  profileMessage.type === "success"
                    ? "bg-green-50 text-green-800"
                    : "bg-red-50 text-red-800"
                }`}
              >
                {profileMessage.text}
              </div>
            )}
            <button
              type="submit"
              disabled={profileSaving}
              className="w-full bg-green-600 text-white font-bold py-3 rounded-lg hover:bg-green-700 disabled:opacity-50 transition"
            >
              {profileSaving ? "Saving…" : "Save changes"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
