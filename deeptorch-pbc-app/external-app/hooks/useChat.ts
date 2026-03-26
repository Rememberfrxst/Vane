import { useCallback, useRef } from 'react';
import { useChatStore } from '../store/chat.store';
import { useSettingsStore } from '../store/settings.store';
import { streamChat, StreamEvent } from '../lib/streaming';
import { api } from '../lib/api';
import { Message, Block } from '../lib/types';
import { useRouter } from 'expo-router';

const generateId = (length: number = 20): string => {
  const chars = 'abcdef0123456789';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
};

export const useChat = () => {
  const router = useRouter();
  const activeReaderRef = useRef<ReadableStreamDefaultReader | null>(null);

  const {
    chatId,
    messages,
    sections,
    files,
    fileIds,
    loading,
    researchEnded,
    messageAppeared,
    chatHistory,
    setChatId,
    setMessages,
    setFiles,
    setFileIds,
    setLoading,
    setResearchEnded,
    setMessageAppeared,
    setChatHistory,
    resetChat,
  } = useChatStore();

  const {
    chatModelProvider,
    embeddingModelProvider,
    optimizationMode,
    sources,
    thinking,
    systemInstructions,
    setSources,
    setOptimizationMode,
  } = useSettingsStore();

  const sendMessage = useCallback(
    async (messageText: string, messageId?: string, isRewrite = false) => {
      if (loading || !messageText.trim()) return;

      setLoading(true);
      setResearchEnded(false);
      setMessageAppeared(false);

      const currentChatId = chatId ?? generateId(20);
      if (!chatId) {
        setChatId(currentChatId);
      }

      messageId = messageId ?? generateId(7);
      const backendId = generateId(20);

      const newMessage: Message = {
        messageId,
        chatId: currentChatId,
        backendId,
        query: messageText,
        responseBlocks: [],
        status: 'answering',
        createdAt: new Date(),
      };

      setMessages((prev) => [...prev, newMessage]);

      try {
        const reader = await streamChat(
          {
            content: messageText,
            message: {
              messageId,
              chatId: currentChatId,
              content: messageText,
            },
            chatId: currentChatId,
            files: fileIds,
            sources,
            optimizationMode,
            history: isRewrite
              ? chatHistory.slice(0, messages.length * 2)
              : chatHistory,
            chatModel: {
              key: chatModelProvider.key || 'kimi-k2.5',
              providerId: chatModelProvider.providerId || 'moonshot',
            },
            embeddingModel: embeddingModelProvider.key ? {
              key: embeddingModelProvider.key,
              providerId: embeddingModelProvider.providerId,
            } : undefined,
            systemInstructions,
            thinking,
          },
          (event: StreamEvent) => {
            handleStreamEvent(event, messageId!);
          },
          () => {
            // onDone
          },
        );

        activeReaderRef.current = reader;

        // Navigate to chat screen after first message
        if (messages.length === 0) {
          router.replace(`/c/${currentChatId}` as any);
        }
      } catch (error) {
        console.error('Send message error:', error);
        setLoading(false);
        setMessages((prev) =>
          prev.map((msg) =>
            msg.messageId === messageId
              ? { ...msg, status: 'error' as const }
              : msg,
          ),
        );
      }
    },
    [
      loading,
      chatId,
      fileIds,
      sources,
      optimizationMode,
      chatHistory,
      chatModelProvider,
      embeddingModelProvider,
      systemInstructions,
      thinking,
      messages.length,
    ],
  );

  const handleStreamEvent = useCallback(
    (event: StreamEvent, messageId: string) => {
      if (event.type === 'error') {
        setLoading(false);
        setMessages((prev) =>
          prev.map((msg) =>
            msg.messageId === messageId
              ? { ...msg, status: 'error' as const }
              : msg,
          ),
        );
        return;
      }

      if (event.type === 'researchComplete') {
        setResearchEnded(true);
      }

      if (event.type === 'block') {
        setMessages((prev) =>
          prev.map((msg) => {
            if (msg.messageId === messageId) {
              const exists = msg.responseBlocks.findIndex(
                (b) => b.id === event.block.id,
              );
              if (exists !== -1) {
                const blocks = [...msg.responseBlocks];
                blocks[exists] = event.block;
                return { ...msg, responseBlocks: blocks };
              }
              return {
                ...msg,
                responseBlocks: [...msg.responseBlocks, event.block],
              };
            }
            return msg;
          }),
        );

        if (
          (event.block.type === 'source' && event.block.data?.length > 0) ||
          event.block.type === 'text'
        ) {
          setMessageAppeared(true);
        }
      }

      if (event.type === 'updateBlock' && event.blockId && event.patch) {
        setMessages((prev) =>
          prev.map((msg) => {
            if (msg.messageId === messageId) {
              const updatedBlocks = msg.responseBlocks.map((block) => {
                if (block.id === event.blockId) {
                  // Simple patch application
                  const updated = { ...block };
                  if (event.patch) {
                    for (const op of event.patch) {
                      if (op.op === 'replace' && op.path) {
                        const pathParts = op.path.split('/').filter(Boolean);
                        let target: any = updated;
                        for (let i = 0; i < pathParts.length - 1; i++) {
                          target = target[pathParts[i]];
                        }
                        if (target) {
                          target[pathParts[pathParts.length - 1]] = op.value;
                        }
                      }
                    }
                  }
                  return updated;
                }
                return block;
              });
              return { ...msg, responseBlocks: updatedBlocks };
            }
            return msg;
          }),
        );
      }

      if (event.type === 'messageEnd') {
        setMessages((prev) =>
          prev.map((msg) =>
            msg.messageId === messageId
              ? { ...msg, status: 'completed' as const }
              : msg,
          ),
        );
        setLoading(false);

        // Update chat history
        const currentMessages = useChatStore.getState().messages;
        const currentMsg = currentMessages.find(
          (m) => m.messageId === messageId,
        );
        if (currentMsg) {
          const textData =
            currentMsg.responseBlocks.find((b) => b.type === 'text')?.data || '';
          const newHistory: [string, string][] = [
            ...useChatStore.getState().chatHistory,
            ['human', currentMsg.query],
            ['assistant', textData as string],
          ];
          setChatHistory(newHistory);
        }

        // Fetch suggestions
        fetchSuggestions(messageId);
      }
    },
    [],
  );

  const fetchSuggestions = useCallback(async (messageId: string) => {
    try {
      const history = useChatStore.getState().chatHistory;
      const data = await api.post('/api/suggestions', { chat_history: history });
      if (data.suggestions && data.suggestions.length > 0) {
        const suggestionBlock: Block = {
          id: generateId(7),
          type: 'suggestion',
          data: data.suggestions,
        };
        setMessages((prev) =>
          prev.map((msg) => {
            if (msg.messageId === messageId) {
              return {
                ...msg,
                responseBlocks: [...msg.responseBlocks, suggestionBlock],
              };
            }
            return msg;
          }),
        );
      }
    } catch {
      // Silently fail
    }
  }, []);

  const stopGeneration = useCallback(() => {
    if (activeReaderRef.current) {
      try {
        activeReaderRef.current.cancel();
      } catch {}
      activeReaderRef.current = null;
    }
    setLoading(false);
    setMessages((prev) =>
      prev.map((msg) =>
        msg.status === 'answering'
          ? { ...msg, status: 'completed' as const }
          : msg,
      ),
    );
  }, []);

  const rewrite = useCallback(
    (messageId: string) => {
      const index = messages.findIndex((msg) => msg.messageId === messageId);
      if (index === -1) return;

      setMessages((prev) => prev.slice(0, index));
      setChatHistory(chatHistory.slice(0, index * 2));

      const messageToRewrite = messages[index];
      sendMessage(messageToRewrite.query, messageToRewrite.messageId, true);
    },
    [messages, chatHistory, sendMessage],
  );

  const loadChat = useCallback(async (id: string) => {
    try {
      const data = await api.get(`/api/chats/${id}`);
      const msgs = data.messages as Message[];
      setMessages(msgs);
      setChatId(id);

      const history: [string, string][] = [];
      msgs.forEach((msg) => {
        history.push(['human', msg.query]);
        const textBlocks = msg.responseBlocks
          .filter((b): b is Block & { type: 'text' } => b.type === 'text')
          .map((b) => b.data)
          .join('\n');
        if (textBlocks) {
          history.push(['assistant', textBlocks]);
        }
      });
      setChatHistory(history);

      if (data.chat?.files) {
        const chatFiles = data.chat.files.map((f: any) => ({
          fileName: f.name,
          fileExtension: f.name.split('.').pop(),
          fileId: f.fileId,
        }));
        setFiles(chatFiles);
        setFileIds(chatFiles.map((f: any) => f.fileId));
      }
      if (data.chat?.sources) {
        setSources(data.chat.sources);
      }
    } catch (error) {
      console.error('Load chat error:', error);
    }
  }, []);

  return {
    chatId,
    messages,
    sections,
    files,
    fileIds,
    loading,
    researchEnded,
    messageAppeared,
    chatHistory,
    sources,
    optimizationMode,
    sendMessage,
    stopGeneration,
    rewrite,
    loadChat,
    resetChat,
    setFiles,
    setFileIds,
    setSources,
    setOptimizationMode,
  };
};
