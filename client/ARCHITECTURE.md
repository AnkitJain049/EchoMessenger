# Client Architecture - Refactored

## Overview
The client has been refactored into **custom hooks** and **reusable components** for better maintainability, testability, and code reuse.

## Directory Structure

```
client/src/
├── App.jsx                 # Main app orchestrator (thin, logic-free rendering)
├── hooks/                  # Custom hooks for business logic
│   ├── index.js           # Export barrel file
│   ├── useAuth.js         # Authentication logic & state
│   ├── useSocket.js       # Socket.IO connection & events
│   ├── useChat.js         # Chat state & message logic
│   ├── useProfile.js      # Profile management & updates
│   └── useUsers.js        # User list & online status
├── components/            # Reusable UI components
│   ├── index.js           # Export barrel file
│   ├── LoginForm.jsx      # Login/Signup UI
│   ├── ProfilePage.jsx    # Profile editing UI
│   ├── ChatInterface.jsx  # Main chat layout
│   ├── Navbar.jsx         # Top navigation
│   ├── Sidebar.jsx        # User list
│   └── ChatWindow.jsx     # Messages & input
├── db.js                  # Dexie (IndexedDB) utilities
├── main.jsx
├── index.css
└── App.css
```

## Custom Hooks

### `useAuth` - Authentication Management
**State:**
- `authMode`, `isLoggedIn`, `user`, `email`, `password`, etc.

**Functions:**
- `handleLogin()` - Login with validation
- `handleSignUp()` - Register with validation
- `handleLogout()` - Clear auth & local storage
- `checkPersistence()` - Load saved user on mount
- `clearAuthForm()` - Reset form fields

**Returns:** All state + functions as object

```jsx
const auth = useAuth();
auth.handleLogin(e); // Returns { success, token, user }
```

---

### `useSocket` - Socket.IO Management
**Handlers:** Initializes all Socket.IO event listeners
- `onMessagesLoaded` - History from server
- `onMessageReceived` - Incoming message
- `onMessagesSeen` - Message status update
- `onTyping` - Typing indicator
- `onUsersOnlineList` - Initial online users
- `onUserOnline` - User came online
- `onUserOffline` - User went offline

**Functions:**
- `connectSocket(token)` - Establish connection
- `disconnectSocket()` - Clean up connection

**Returns:** `{ socket, connectSocket, disconnectSocket }`

```jsx
const { socket, connectSocket } = useSocket({ ...handlers });
connectSocket(token);
socket.current.emit("send_message", { message, room });
```

---

### `useChat` - Chat State & Logic
**State:**
- `currentChat`, `room`, `message`, `chatLog`, `typingStatus`

**Functions:**
- `startChat(socket, user, targetUser)` - Initialize room
- `sendMessage(socket)` - Emit message to server
- `loadMessages(history)` - Set chat history
- `addMessage(data)` - Append received message
- `markMessagesSeen()` - Update seen status
- `clearChat()` - Reset state

**Returns:** All state + functions as object

---

### `useProfile` - Profile Management
**State:**
- `showProfilePage`, `profileName`, `profilePhotoFile/Preview`, `profileMessage`, `profileSaving`

**Functions:**
- `openProfile(user)` - Initialize profile form
- `closeProfile()` - Hide profile page
- `handlePhotoChange(e)` - Handle image selection
- `handleSaveProfile(e, user, callback)` - Upload photo & update profile

**Returns:** All state + functions as object

---

### `useUsers` - User List & Online Status
**State:**
- `allUsers`, `searchTerm`, `onlineUserIds`, `filteredUsers`

**Features:**
- Auto-fetches users from cache + API on login
- Filters by search term
- Tracks online status

**Functions:**
- `addOnlineUser(userId)` / `removeOnlineUser(userId)`
- `setOnlineUsers(userIds)` - Bulk update
- `clearUsers()` - Reset

**Returns:** All state + functions as object

---

## Components

### `LoginForm`
Login/Signup UI component. Receives all props explicitly.

**Props:**
```jsx
<LoginForm
  authMode={string}
  switchMode={function}
  handleLogin={async function}
  handleSignUp={async function}
  authMessage={object | null}
  email={string}
  setEmail={function}
  // ... password, name, etc.
/>
```

---

### `ProfilePage`
Profile editing UI. Receives all props explicitly.

**Props:**
```jsx
<ProfilePage
  user={object}
  profileName={string}
  setProfileName={function}
  profilePhotoPreview={string | null}
  profileMessage={object | null}
  profileSaving={boolean}
  onClose={function}
  onSave={async function}
  onPhotoChange={function}
/>
```

---

### `ChatInterface`
Main chat layout container. Composes `Navbar`, `Sidebar`, `ChatWindow`.

**Props:** All chat-related state and handlers

---

### `Navbar`, `Sidebar`, `ChatWindow`
Smaller "dumb" components focused on rendering.

---

## App.jsx - Orchestrator

The main `App.jsx` is now **thin and declarative**:

1. **Initialize hooks** at the top
2. **Set up refs & effects** for persistence & sync
3. **Define handlers** (composition of hook functions)
4. **Conditional rendering** - Choose screen based on `isLoggedIn` & `showProfilePage`
5. **Pass props to components** - No inline JSX

```jsx
// Initialize
const auth = useAuth();
const chat = useChat();

// Effects
useEffect(() => { /* persistence */ }, []);

// Handlers
const handleLogout = async () => { /* compose */ };
const handleStartChat = async (u) => { /* compose */ };

// Render
if (!auth.isLoggedIn) return <LoginForm {...props} />;
if (profile.showProfilePage) return <ProfilePage {...props} />;
return <ChatInterface {...props} />;
```

---

## Benefits

| Aspect | Before | After |
|--------|--------|-------|
| **File Size** | 634 lines | 154 lines (App.jsx) |
| **State Management** | Scattered useState | Organized in hooks |
| **Reusability** | Tied to App.jsx | Independent hooks |
| **Testing** | Hard to mock | Easy to test hooks in isolation |
| **Maintainability** | Monolithic | Modular & focused |
| **Component Composition** | Inline JSX | Separate components |

---

## Usage in Other Components

Hooks can be imported and reused anywhere:

```jsx
// In a modal or dialog
import { useChat, useUsers } from "./hooks";

export function MyCustomComponent() {
  const chat = useChat();
  const users = useUsers(true, { id: "123" });
  
  return <div>{users.filteredUsers.length} users online</div>;
}
```

---

## Migration Notes

1. **No breaking changes** to backend API
2. **Same functionality** - Just reorganized
3. **All localStorage** operations preserved
4. **Socket.IO events** unchanged
5. **Dexie cache** untouched
