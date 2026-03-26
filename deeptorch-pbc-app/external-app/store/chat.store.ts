import { create } from 'zustand';
import { Message, Section, Block, Widget, FileItem, ResearchBlock } from '../lib/types';

interface ChatState {
  chatId: string | undefined;
  messages: Message[];
  sections: Section[];
  files: FileItem[];
  fileIds: string[];
  loading: boolean;
  researchEnded: boolean;
  messageAppeared: boolean;
  chatHistory: [string, string][];

  setChatId: (id: string | undefined) => void;
  setMessages: (msgs: Message[] | ((prev: Message[]) => Message[])) => void;
  setFiles: (files: FileItem[]) => void;
  setFileIds: (ids: string[]) => void;
  setLoading: (loading: boolean) => void;
  setResearchEnded: (ended: boolean) => void;
  setMessageAppeared: (appeared: boolean) => void;
  setChatHistory: (history: [string, string][]) => void;
  resetChat: () => void;
}

const computeSections = (messages: Message[]): Section[] => {
  return messages.map((msg) => {
    const textBlocks: string[] = [];
    let speechMessage = '';
    let thinkingEnded = false;
    let suggestions: string[] = [];

    const sourceBlocks = msg.responseBlocks.filter(
      (block): block is Block & { type: 'source' } => block.type === 'source',
    );
    const sources = sourceBlocks.flatMap((block) => block.data);

    const widgetBlocks = msg.responseBlocks
      .filter((b) => b.type === 'widget')
      .map((b) => b.data) as Widget[];

    msg.responseBlocks.forEach((block) => {
      if (block.type === 'text') {
        let processedText = block.data;

        if (processedText.includes('<think>')) {
          const openThinkTag = processedText.match(/<think>/g)?.length || 0;
          const closeThinkTag = processedText.match(/<\/think>/g)?.length || 0;
          if (openThinkTag && !closeThinkTag) {
            processedText += '</think>';
          }
        }

        if (block.data.includes('</think>')) {
          thinkingEnded = true;
        }

        if (sources.length > 0) {
          const regex = /\[(\d+)\]/g;
          speechMessage += block.data.replace(/\[\d+\]/g, '');
        } else {
          const regex = /\[(\d+)\]/g;
          processedText = processedText.replace(regex, '');
          speechMessage += block.data.replace(regex, '');
        }

        textBlocks.push(processedText);
      } else if (block.type === 'suggestion') {
        suggestions = block.data;
      }
    });

    return {
      message: msg,
      parsedTextBlocks: textBlocks,
      speechMessage,
      thinkingEnded,
      suggestions,
      widgets: widgetBlocks,
    };
  });
};

export const useChatStore = create<ChatState>((set, get) => ({
  chatId: undefined,
  messages: [],
  sections: [],
  files: [],
  fileIds: [],
  loading: false,
  researchEnded: false,
  messageAppeared: false,
  chatHistory: [],

  setChatId: (id) => set({ chatId: id }),
  setMessages: (msgs) => {
    if (typeof msgs === 'function') {
      const prev = get().messages;
      const newMsgs = msgs(prev);
      set({ messages: newMsgs, sections: computeSections(newMsgs) });
    } else {
      set({ messages: msgs, sections: computeSections(msgs) });
    }
  },
  setFiles: (files) => set({ files }),
  setFileIds: (ids) => set({ fileIds: ids }),
  setLoading: (loading) => set({ loading }),
  setResearchEnded: (ended) => set({ researchEnded: ended }),
  setMessageAppeared: (appeared) => set({ messageAppeared: appeared }),
  setChatHistory: (history) => set({ chatHistory: history }),
  resetChat: () =>
    set({
      chatId: undefined,
      messages: [],
      sections: [],
      files: [],
      fileIds: [],
      loading: false,
      researchEnded: false,
      messageAppeared: false,
      chatHistory: [],
    }),
}));
