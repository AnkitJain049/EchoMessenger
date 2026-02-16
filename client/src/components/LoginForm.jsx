import React from "react";

const SuccessIcon = () => (
  <svg className="w-5 h-5 shrink-0 text-green-500" fill="currentColor" viewBox="0 0 20 20">
    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
  </svg>
);

const ErrorIcon = () => (
  <svg className="w-5 h-5 shrink-0 text-red-500" fill="currentColor" viewBox="0 0 20 20">
    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
  </svg>
);

export function LoginForm({ authMode, switchMode, handleLogin, handleSignUp, authMessage, email, setEmail, password, setPassword, name, setName, verifyPassword, setVerifyPassword }) {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-[#e8f5e9] p-4">
      <div className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-sm border-t-4 border-green-600">
        <h2 className="text-3xl font-extrabold mb-2 text-green-600 text-center">EchoMessenger</h2>
        <p className="text-gray-500 text-sm text-center mb-6">Real-time Chat</p>

        <div className="flex rounded-lg bg-gray-100 p-1 mb-6">
          <button
            type="button"
            onClick={() => switchMode("login")}
            className={`flex-1 py-2 text-sm font-semibold rounded-md transition ${
              authMode === "login" ? "bg-white text-green-700 shadow" : "text-gray-600 hover:text-gray-900"
            }`}
          >
            Log in
          </button>
          <button
            type="button"
            onClick={() => switchMode("signup")}
            className={`flex-1 py-2 text-sm font-semibold rounded-md transition ${
              authMode === "signup" ? "bg-white text-green-700 shadow" : "text-gray-600 hover:text-gray-900"
            }`}
          >
            Sign up
          </button>
        </div>

        {authMessage && (
          <div
            role="alert"
            className={`mb-4 px-4 py-3 rounded-lg text-sm font-medium flex items-center gap-2 ${
              authMessage.type === "success"
                ? "bg-green-50 text-green-800 border border-green-200"
                : "bg-red-50 text-red-800 border border-red-200"
            }`}
          >
            {authMessage.type === "success" ? <SuccessIcon /> : <ErrorIcon />}
            {authMessage.text}
          </div>
        )}

        {authMode === "login" ? (
          <form onSubmit={handleLogin} className="flex flex-col gap-3">
            <input
              type="email"
              placeholder="Email"
              value={email}
              autoComplete="email"
              className="w-full p-3 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
              onChange={(e) => setEmail(e.target.value)}
            />
            <input
              type="password"
              placeholder="Password"
              value={password}
              autoComplete="current-password"
              className="w-full p-3 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
              onChange={(e) => setPassword(e.target.value)}
            />
            <button type="submit" className="w-full bg-green-600 text-white font-bold py-3 rounded-lg hover:bg-green-700 transition mt-2">
              Log in
            </button>
          </form>
        ) : (
          <form onSubmit={handleSignUp} className="flex flex-col gap-3">
            <input
              type="text"
              placeholder="Full name"
              value={name}
              autoComplete="name"
              className="w-full p-3 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
              onChange={(e) => setName(e.target.value)}
            />
            <input
              type="email"
              placeholder="Email"
              value={email}
              autoComplete="email"
              className="w-full p-3 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
              onChange={(e) => setEmail(e.target.value)}
            />
            <input
              type="password"
              placeholder="Password (min 6 characters)"
              value={password}
              autoComplete="new-password"
              className="w-full p-3 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
              onChange={(e) => setPassword(e.target.value)}
            />
            <input
              type="password"
              placeholder="Verify password"
              value={verifyPassword}
              autoComplete="new-password"
              className="w-full p-3 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
              onChange={(e) => setVerifyPassword(e.target.value)}
            />
            <button type="submit" className="w-full bg-green-600 text-white font-bold py-3 rounded-lg hover:bg-green-700 transition mt-2">
              Create account
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
