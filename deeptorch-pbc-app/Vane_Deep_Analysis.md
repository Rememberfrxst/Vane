# Vane Mobile Application - Deep Analysis

This document provides a comprehensive, feature-by-feature, and button-by-button analysis of the Vane Mobile application codebase (`deeptorch-pbc-app`). The app is built with React Native (Expo) and styled with a custom theme system, mirroring the web platform's aesthetic (similar to Perplexity AI).

---

## 1. Global Navigation & Layout

### **Sidebar Drawer (`DrawerContext.tsx`)**
The application uses a custom sliding drawer for global navigation and chat history access.

**Buttons & Interactions:**
- **Overlay Backdrop**: Tapping the darkened background closes the drawer (`closeDrawer()`).
- **New Chat Button (`+` icon)**: Located at the top right of the drawer next to the logo. Action: Closes the drawer, resets the chat state (`resetChat()`), and navigates to the Home screen (`/`).
- **Nav Items (Home, Discover, History)**: 
  - Highlights the currently active route.
  - Action: Closes the drawer and navigates to the respective screen using `expo-router`.
- **Recent Chats List**: Clickable chat thread titles.
  - Action: Closes the drawer and routes the user to the specific chat screen (`/c/[chatId]`).
- **Settings Button**: Located at the bottom of the drawer.
  - Action: Closes the drawer and navigates to `/settings`.

---

## 2. Core Screens

### **Home Screen (`index.tsx`)**
The main landing page for starting a new research session.

**Buttons & Features:**
- **Hamburger Menu (Top Left)**: Action (`openDrawer()`): Opens the global navigation sidebar.
- **Message Input Bar**: Deeply integrated input component (`MessageInput`). (See Section 3 for breakdown).
- **Suggestion Chips**: Scrollable horizontal list of predefined questions (e.g., "What is AGI...").
  - Action: Triggers `sendMessage(suggestion)` immediately starting a new chat thread with the selected query.

### **Discover Screen (`discover.tsx`)**
A news/article discovery feed with filtering capabilities.

**Buttons & Features:**
- **Hamburger Menu (Top Left)**: Opens the drawer.
- **Topic Filters (Horizontal List)**: Pills like 'All', 'Tech', 'Finance', 'Art', etc.
  - Action: Updates `selectedTopic` state, which triggers a re-fetch of articles via `/api/discover?topic=...`.
- **Article Card**: Displays an image thumbnail, title, description, and source tag.
  - Action: Uses `Linking.openURL(item.url)` to open the article link in the device's native browser.
- **Pull-to-Refresh**: Swiping down on the list triggers `loadArticles()` to fetch fresh news.

### **History / Library Screen (`library.tsx`)**
A centralized hub for viewing past chat sessions.

**Buttons & Features:**
- **Hamburger Menu (Top Left)**: Opens the drawer.
- **Chat History Card**: Displays chat title, relative time (e.g., '5m ago'), and metadata (sources/files).
  - Action: Navigates to `/c/[chatId]`.
- **Delete Button (Trash Icon)**: Located on the right edge of each chat card.
  - Action: Triggers an `Alert.alert` for confirmation. If "Delete" is pressed, calls `api.delete('/api/chats/[id]')` and removes the item from the local state.
- **Pull-to-Refresh**: Refresh loop to sync latest chats from the server.

### **Settings Screen (`settings.tsx`)**
Manages application preferences, backend connectivity, and personalization.

**Buttons & Features:**
- **Back Button (Top Left)**: Action (`router.back()`): Returns to the previous screen.
- **API Base URL Input**: Text input for the Vane server address. 
  - **Save Button**: Updates the URL in `useSettingsStore` and shows a native "Saved" alert.
- **Dark Mode Toggle (Switch)**: 
  - Action (`toggleTheme()`): Instantly switches the app-wide context between light and dark modes.
- **System Instructions Input**: A multiline text area for defining custom persona instructions.
  - **Save Button**: Saves the context to `useSettingsStore` for future AI chats and shows a confirmation alert.

### **Chat Screen (`/c/[chatId].tsx`)**
The active conversation view displaying streaming responses.

**Buttons & Features:**
- **Header Tools (`ChatHeader.tsx`)**: Manages contextual chat actions (typically Share, Delete, or Back).
- **Message Box (`MessageBox.tsx`)**: Renders individual AI/User messages and associated metadata.
- **Auto-Scroll Behavior**: The `ScrollView` watches for section updates and automatically scrolls to the bottom (`scrollToEnd()`) as the AI streams content.
- **Sticky Bottom Input**: Reuses the core `MessageInput` component allowing follow-up questions.

---

## 3. Deep Dive: Complex Components

### **Message Input Component (`MessageInput.tsx`)**
The most feature-dense element in the app, handling user queries, attachments, and model controls.

**Buttons & Interactions:**
- **Expanding Text Input**: Auto-expands based on content height (up to a max height of 150/160px).
  - Submit Action on Keyboard triggers `handleSend()`.
- **Attach Button (`+` icon)**: On the left.
  - Action: Toggles `showAttachMenu` state to reveal file/image upload options (`AttachMenu.tsx`).
- **Model Selector**: Drops down a sheet to pick the AI model (See distinct component breakdown below).
- **Voice/Mic Button**: Reserved for future speech-to-text input. (Currently visual UI).
- **Send Button (Up Arrow)**: 
  - Disabled if text is empty.
  - Action: Triggers `sendMessage(message)` and clears the input.
- **Stop Generation Button (Square Icon)**: Replaces the 'Send' button while the AI is streaming.
  - Action: Triggers `stopGeneration()` to halt the backend stream.

### **Model Selector Component (`ModelSelector.tsx`)**
A custom Bottom Sheet modal for choosing which LLM to query.

**Buttons & Interactions:**
- **Trigger Button**: Displays the current model name and a chevron. Taps open the bottom sheet modal.
- **Close Button (`X` Top Right) & Backdrop**: Dismisses the modal.
- **Model Item Row**: Lists models from `STATIC_MODELS` (e.g., GPT-4, Kimi). Displays provider icons and model badges.
  - Action: Tapping a row saves the `providerId` and `key` to `useSettingsStore` and closes the modal.
- **Thinking Toggle Switch**: Specific logic specifically enabled for "Kimi" models (`kimi-k2.5`, `kimi-k2`). 
  - Renders conditionally under the selected model. Needs the user to flip it to enable extended reasoning (Chain of Thought). Updates the `thinking` boolean in settings.

---

## Summary
The Vane Mobile App is structured around a highly reusable core chat UI, robust state management via Zustand (`chat.store`, `settings.store`), and a dedicated API abstraction layer. All buttons and interactive layers feature immediate visual feedback (e.g., active opacity drops) and utilize custom cohesive theming based on a contextual color palette.
