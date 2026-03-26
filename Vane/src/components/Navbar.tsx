import { Share, Trash, FileText, FileDown } from 'lucide-react';
import { Message } from './ChatWindow';
import { useEffect, useState, Fragment } from 'react';
import { formatTimeDifference } from '@/lib/utils';
import DeleteChat from './DeleteChat';
import {
  Popover,
  PopoverButton,
  PopoverPanel,
  Transition,
} from '@headlessui/react';
import jsPDF from 'jspdf';
import { useChat, Section } from '@/lib/hooks/useChat';
import { SourceBlock } from '@/lib/types';
import { useMobileSidebar } from './MobileSidebar';
import { Menu, MoreHorizontal } from 'lucide-react';

const downloadFile = (filename: string, content: string, type: string) => {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, 0);
};

const exportAsMarkdown = (sections: Section[], title: string) => {
  const date = new Date(
    sections[0].message.createdAt || Date.now(),
  ).toLocaleString();
  let md = `# 💬 Chat Export: ${title}\n\n`;
  md += `*Exported on: ${date}*\n\n---\n`;

  sections.forEach((section, idx) => {
    md += `\n---\n`;
    md += `**🧑 User**  
`;
    md += `*${new Date(section.message.createdAt).toLocaleString()}*\n\n`;
    md += `> ${section.message.query.replace(/\n/g, '\n> ')}\n`;

    if (section.message.responseBlocks.length > 0) {
      md += `\n---\n`;
      md += `**🤖 Assistant**  
`;
      md += `*${new Date(section.message.createdAt).toLocaleString()}*\n\n`;
      md += `> ${section.message.responseBlocks
        .filter((b) => b.type === 'text')
        .map((block) => block.data)
        .join('\n')
        .replace(/\n/g, '\n> ')}\n`;
    }

    const sourceResponseBlock = section.message.responseBlocks.find(
      (block) => block.type === 'source',
    ) as SourceBlock | undefined;

    if (
      sourceResponseBlock &&
      sourceResponseBlock.data &&
      sourceResponseBlock.data.length > 0
    ) {
      md += `\n**Citations:**\n`;
      sourceResponseBlock.data.forEach((src: any, i: number) => {
        const url = src.metadata?.url || '';
        md += `- [${i + 1}] [${url}](${url})\n`;
      });
    }
  });
  md += '\n---\n';
  downloadFile(`${title || 'chat'}.md`, md, 'text/markdown');
};

const exportAsPDF = (sections: Section[], title: string) => {
  const doc = new jsPDF();
  const date = new Date(
    sections[0]?.message?.createdAt || Date.now(),
  ).toLocaleString();
  let y = 15;
  const pageHeight = doc.internal.pageSize.height;
  doc.setFontSize(18);
  doc.text(`Chat Export: ${title}`, 10, y);
  y += 8;
  doc.setFontSize(11);
  doc.setTextColor(100);
  doc.text(`Exported on: ${date}`, 10, y);
  y += 8;
  doc.setDrawColor(200);
  doc.line(10, y, 200, y);
  y += 6;
  doc.setTextColor(30);

  sections.forEach((section, idx) => {
    if (y > pageHeight - 30) {
      doc.addPage();
      y = 15;
    }
    doc.setFont('helvetica', 'bold');
    doc.text('User', 10, y);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(120);
    doc.text(`${new Date(section.message.createdAt).toLocaleString()}`, 40, y);
    y += 6;
    doc.setTextColor(30);
    doc.setFontSize(12);
    const userLines = doc.splitTextToSize(section.message.query, 180);
    for (let i = 0; i < userLines.length; i++) {
      if (y > pageHeight - 20) {
        doc.addPage();
        y = 15;
      }
      doc.text(userLines[i], 12, y);
      y += 6;
    }
    y += 6;
    doc.setDrawColor(230);
    if (y > pageHeight - 10) {
      doc.addPage();
      y = 15;
    }
    doc.line(10, y, 200, y);
    y += 4;

    if (section.message.responseBlocks.length > 0) {
      if (y > pageHeight - 30) {
        doc.addPage();
        y = 15;
      }
      doc.setFont('helvetica', 'bold');
      doc.text('Assistant', 10, y);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      doc.setTextColor(120);
      doc.text(
        `${new Date(section.message.createdAt).toLocaleString()}`,
        40,
        y,
      );
      y += 6;
      doc.setTextColor(30);
      doc.setFontSize(12);
      const assistantLines = doc.splitTextToSize(
        section.parsedTextBlocks.join('\n'),
        180,
      );
      for (let i = 0; i < assistantLines.length; i++) {
        if (y > pageHeight - 20) {
          doc.addPage();
          y = 15;
        }
        doc.text(assistantLines[i], 12, y);
        y += 6;
      }

      const sourceResponseBlock = section.message.responseBlocks.find(
        (block) => block.type === 'source',
      ) as SourceBlock | undefined;

      if (
        sourceResponseBlock &&
        sourceResponseBlock.data &&
        sourceResponseBlock.data.length > 0
      ) {
        doc.setFontSize(11);
        doc.setTextColor(80);
        if (y > pageHeight - 20) {
          doc.addPage();
          y = 15;
        }
        doc.text('Citations:', 12, y);
        y += 5;
        sourceResponseBlock.data.forEach((src: any, i: number) => {
          const url = src.metadata?.url || '';
          if (y > pageHeight - 15) {
            doc.addPage();
            y = 15;
          }
          doc.text(`- [${i + 1}] ${url}`, 15, y);
          y += 5;
        });
        doc.setTextColor(30);
      }
      y += 6;
      doc.setDrawColor(230);
      if (y > pageHeight - 10) {
        doc.addPage();
        y = 15;
      }
      doc.line(10, y, 200, y);
      y += 4;
    }
  });
  doc.save(`${title || 'chat'}.pdf`);
};

const Navbar = () => {
  const [title, setTitle] = useState<string>('');
  const [timeAgo, setTimeAgo] = useState<string>('');

  const { sections, chatId } = useChat();
  const { openSidebar } = useMobileSidebar();

  useEffect(() => {
    if (sections.length > 0 && sections[0].message) {
      const newTitle =
        sections[0].message.query.length > 30
          ? `${sections[0].message.query.substring(0, 30).trim()}...`
          : sections[0].message.query || 'New Conversation';

      setTitle(newTitle);
      const newTimeAgo = formatTimeDifference(
        new Date(),
        sections[0].message.createdAt,
      );
      setTimeAgo(newTimeAgo);
    }
  }, [sections]);

  useEffect(() => {
    const intervalId = setInterval(() => {
      if (sections.length > 0 && sections[0].message) {
        const newTimeAgo = formatTimeDifference(
          new Date(),
          sections[0].message.createdAt,
        );
        setTimeAgo(newTimeAgo);
      }
    }, 1000);

    return () => clearInterval(intervalId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="sticky -mx-4 lg:mx-0 top-0 z-40 !bg-base/95 backdrop-blur-sm">
      <div className="px-4 lg:px-6">
        <div className="flex items-center justify-between h-[54px] px-4 ">
          {/* Left side — hamburger + title */}
          <div className="flex items-center min-w-0 flex-1">
            <button
              onClick={openSidebar}
              className="lg:hidden mr-2 p-2 -ml-2 rounded-lg hover:bg-light-200/60 dark:hover:bg-dark-200/60 transition-colors duration-300"
              aria-label="Open Sidebar"
            >
              <Menu size={20} className="text-black/70 dark:text-white/70" />
            </button>

            <div className="flex items-center gap-5 h-[54px] min-w-0">
              <span className="text-sm font-medium text-black/90 dark:text-white/90 truncate max-w-[200px] md:max-w-[300px]">
                {title || 'New Conversation'}
              </span>
            </div>
          </div>

          {/* Right side — actions */}
          <div className="flex items-center flex-shrink-0">
            <Popover className="relative">
              <PopoverButton className="inline-flex items-center justify-center p-2 rounded-lg text-black/50 dark:text-white/50 hover:text-black/80 dark:hover:text-white/80 hover:bg-light-200/60 dark:hover:bg-dark-200/60 transition-all duration-300 outline-none">
                <MoreHorizontal size={16} />
              </PopoverButton>
              <Transition
                as={Fragment}
                enter="transition ease-out duration-200"
                enterFrom="opacity-0 translate-y-1"
                enterTo="opacity-100 translate-y-0"
                leave="transition ease-in duration-150"
                leaveFrom="opacity-100 translate-y-0"
                leaveTo="opacity-0 translate-y-1"
              >
                <PopoverPanel className="absolute right-0 mt-2 w-[260px] origin-top-right bg-raised shadow-xl border border-subtlest p-2 rounded-xl z-50">
                  <div className="w-full overflow-hidden group relative">
                    <div className="px-2 flex flex-col justify-center">
                      <div className="gap-x-2 py-2 px-2 group relative flex items-center justify-between">
                        <div className="relative font-sans text-sm font-medium text-foreground selection:bg-super/50 selection:text-foreground dark:selection:bg-super/10 dark:selection:text-super line-clamp-3">
                          {title || 'New Conversation'}
                        </div>
                      </div>
                      <div className="px-2 pb-2 gap-2 flex flex-col">
                        <div className="gap-x-3 flex items-center justify-between overflow-hidden">
                          <div className="flex-shrink-0 font-sans text-xs font-normal text-quiet selection:bg-super/50 selection:text-foreground dark:selection:bg-super/10 dark:selection:text-super">Created by</div>
                          <div className="min-w-0 font-sans text-xs font-normal text-foreground truncate selection:bg-super/50 selection:text-foreground dark:selection:bg-super/10 dark:selection:text-super">You</div>
                        </div>
                        <div className="gap-x-3 flex items-center justify-between overflow-hidden">
                          <div className="flex-shrink-0 font-sans text-xs font-normal text-quiet selection:bg-super/50 selection:text-foreground dark:selection:bg-super/10 dark:selection:text-super">Last Updated</div>
                          <div className="min-w-0 font-sans text-xs font-normal text-foreground truncate selection:bg-super/50 selection:text-foreground dark:selection:bg-super/10 dark:selection:text-super">
                            <span title={sections[0]?.message?.createdAt ? new Date(sections[0].message.createdAt).toLocaleString() : ''}>
                              {timeAgo || 'Just now'}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div role="separator" aria-orientation="horizontal" className="border-subtlest my-1 mx-2 border-t" />

                    <button
                      className="reset flex max-w-full w-full select-none items-center font-sans text-foreground focus:outline-none focus-visible:outline-none hover:bg-subtle cursor-pointer rounded-lg gap-2 text-sm p-2 transition-colors duration-200"
                      onClick={() => exportAsPDF(sections, title || '')}
                    >
                      <div className="flex-1 grid grid-cols-[auto_1fr_auto] gap-y-0.5 items-center">
                        <div className="empty:hidden flex shrink-0 items-center mr-2">
                          <FileDown size={16} />
                        </div>
                        <div className="col-start-2 min-w-0">
                          <div className="flex items-center gap-1 text-left">
                            <div className="min-w-0">Export as PDF</div>
                          </div>
                        </div>
                      </div>
                    </button>

                    <button
                      className="reset flex max-w-full w-full select-none items-center font-sans text-foreground focus:outline-none focus-visible:outline-none hover:bg-subtle cursor-pointer rounded-lg gap-2 text-sm p-2 transition-colors duration-200"
                      onClick={() => exportAsMarkdown(sections, title || '')}
                    >
                      <div className="flex-1 grid grid-cols-[auto_1fr_auto] gap-y-0.5 items-center">
                        <div className="empty:hidden flex shrink-0 items-center mr-2">
                          <FileText size={16} />
                        </div>
                        <div className="col-start-2 min-w-0">
                          <div className="flex items-center gap-1 text-left">
                            <div className="min-w-0">Export as Markdown</div>
                          </div>
                        </div>
                      </div>
                    </button>

                    <div role="separator" aria-orientation="horizontal" className="border-subtlest my-1 mx-2 border-t" />

                    <DeleteChat
                      redirect
                      chatId={chatId!}
                      chats={[]}
                      setChats={() => { }}
                      asMenuItem
                    />
                  </div>
                </PopoverPanel>
              </Transition>
            </Popover>
          </div>
        </div>
      </div>
      {/* Bottom border line */}
      <div className="h-px bg-subtlest" />
    </div>
  );
};

export default Navbar;
