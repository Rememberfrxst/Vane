'use client';

import React from 'react';
import Markdown, { MarkdownToJSX, RuleType } from 'markdown-to-jsx';
import { cn } from '@/lib/utils';
import CodeBlock from './CodeBlock';
import Citation from './Citation';
import ThinkBox from '../ThinkBox';

/* ─────────────────────────────────────────────────────────────
   Design tokens (mapped to the project's tailwind aliases)
   ─ text-nero   = oklch(var(--main-text-clr))  → primary text
   ─ text-quiet  = oklch(var(--foreground-quiet-color)) → muted/marker
   ─ bg-subtle   = oklch(var(--background-subtle-color)) → thead bg
   ─ bg-raised   = oklch(var(--raised-background)) → table bg
   ─ text-super  = hsl(var(--super-clr)) → accent / links
   ───────────────────────────────────────────────────────────── */

/** H1 */
const MdH1 = ({ children, ...p }: React.HTMLAttributes<HTMLHeadingElement>) => (
  <h1 {...p} className="mb-3 mt-6 text-[1.25rem] first:mt-0 text-nero font-neno">
    {children}
  </h1>
);

/**
 * H2 — pixel-perfect match to Perplexity:
 *   font-editorial font-bold mb-2 mt-4 text-lg first:mt-0
 *   (font-editorial → project uses   bold, same visual weight)
 */
const MdH2 = ({ children, ...p }: React.HTMLAttributes<HTMLHeadingElement>) => (
  <h2
    {...p}
    className="mb-2 mt-4 text-[1.25rem] first:mt-0 text-nero font-neno [hr+&]:mt-4"
  >
    {children}
  </h2>
);

/** H3 */
const MdH3 = ({ children, ...p }: React.HTMLAttributes<HTMLHeadingElement>) => (
  <h3 {...p} className="mb-1.5 mt-4 text-[1.25rem] first:mt-0 text-nero font-neno">
    {children}
  </h3>
);

/** H4 */
const MdH4 = ({ children, ...p }: React.HTMLAttributes<HTMLHeadingElement>) => (
  <h4 {...p} className="mb-1 mt-3 text-[1.25rem] first:mt-0 text-nero font-neno">
    {children}
  </h4>
);

/** H5 */
const MdH5 = ({ children, ...p }: React.HTMLAttributes<HTMLHeadingElement>) => (
  <h5 {...p} className="mb-1 mt-3 text-[1.25rem] first:mt-0 text-quiet font-neno">
    {children}
  </h5>
);

/** H6 */
const MdH6 = ({ children, ...p }: React.HTMLAttributes<HTMLHeadingElement>) => (
  <h6
    {...p}
    className="mb-0.5 mt-3 text-[1.25rem] uppercase tracking-wider first:mt-0 text-quiet font-neno"
  >
    {children}
  </h6>
);

/**
 * Paragraph — matches Perplexity exactly:
 *   my-2 [&+p]:mt-4 leading-relaxed text-base
 */
const MdP = ({ children, ...p }: React.HTMLAttributes<HTMLParagraphElement>) => (
  <p
    {...p}
    className="my-2 font-normal text-[1.125rem] leading-[1.6] text-nero font-neno [&+p]:mt-4"
  >
    {children}
  </p>
);

/** Strong — Perplexity uses prose-strong:font-bold */
const MdStrong = ({ children, ...p }: React.HTMLAttributes<HTMLElement>) => (
  <strong {...p} className="font-normal">
    {children}
  </strong>
);

/** Em / Italic */
const MdEm = ({ children, ...p }: React.HTMLAttributes<HTMLElement>) => (
  <em {...p} className="font-neno">
    {children}
  </em>
);

/**
 * Unordered list — Perplexity: marker:text-quiet list-disc
 */
const MdUl = ({ children, ...p }: React.HTMLAttributes<HTMLUListElement>) => (
  <ul {...p} className="list-disc marker:text-quiet font-neno my-2 pl-6 space-y-0">
    {children}
  </ul>
);

/** Ordered list */
const MdOl = ({ children, ...p }: React.HTMLAttributes<HTMLOListElement>) => (
  <ol {...p} className="list-decimal marker:text-quiet font-neno my-2 pl-6 space-y-0">
    {children}
  </ol>
);

/**
 * List item — Perplexity:
 *   py-0 my-0 prose-p:pt-0 prose-p:mb-2 prose-p:my-0
 *   [&>p]:pt-0 [&>p]:mb-2 [&>p]:my-0
 */
const MdLi = ({ children, ...p }: React.HTMLAttributes<HTMLLIElement>) => {
  const isBlock = (child: any) =>
    child &&
    typeof child === 'object' &&
    'type' in child &&
    (child.type === MdP ||
      child.type === MdUl ||
      child.type === MdOl ||
      child.type === MdBlockquote ||
      child.type === MdTable ||
      child.type === 'pre' ||
      child.type === 'div');

  const elements: React.ReactNode[] = [];
  let inlineBuffer: React.ReactNode[] = [];

  React.Children.forEach(children, (child, i) => {
    if (isBlock(child)) {
      if (inlineBuffer.length > 0) {
        elements.push(<MdP key={`p-${i}`}>{inlineBuffer}</MdP>);
        inlineBuffer = [];
      }
      elements.push(child);
    } else {
      inlineBuffer.push(child);
    }
  });

  if (inlineBuffer.length > 0) {
    elements.push(<MdP key="p-last">{inlineBuffer}</MdP>);
  }

  return (
    <li
      {...p}
      className="py-0 my-0 font-normal text-[1.125rem] leading-[1.65] text-nero font-neno prose-p:pt-0 prose-p:mb-2 prose-p:my-0 [&>p]:pt-0 [&>p]:mb-2 [&>p]:my-0"
    >
      {elements}
    </li>
  );
};

/** Horizontal rule */
const MdHr = () => (
  <hr className="my-4 border-none h-px bg-black/10 dark:bg-white/10" />
);

/** Blockquote */
const MdBlockquote = ({ children, ...p }: React.HTMLAttributes<HTMLElement>) => (
  <blockquote
    {...p}
    className="my-3 pl-3 border-l-2 border-super/40 text-quiet italic text-base leading-relaxed"
  >
    {children}
  </blockquote>
);

/**
 * Inline code — warm amber/orange badge (Perplexity style)
 */
const MdCode = ({ children, className, ...p }: React.HTMLAttributes<HTMLElement>) => {
  if (className) {
    return (
      <code {...p} className={className}>
        {children}
      </code>
    );
  }
  return (
    <code
      {...p}
      className="inline-flex items-center px-[0.3rem] py-[1px] rounded text-[0.83em] font-mono bg-[#EC93691a] text-[#ec9369] dark:bg-[#EC936920] dark:text-[#ecb09a]"
    >
      {children}
    </code>
  );
};

/** Anchor / Link */
const MdA = ({ children, href, ...p }: React.AnchorHTMLAttributes<HTMLAnchorElement>) => (
  <a
    {...p}
    href={href}
    target="_blank"
    rel="noopener noreferrer"
    className="text-super underline underline-offset-2 decoration-super/40 hover:decoration-super transition-colors duration-150"
  >
    {children}
  </a>
);

/* ─────────────────────────────────────────────────────────────
   Table — matches Perplexity's exact structure
   ───────────────────────────────────────────────────────────── */

const MdTable = ({ children, ...p }: React.HTMLAttributes<HTMLTableElement>) => (
  <div className="group relative my-[1em]">
    {/* Perplexity's scrollable rounded container */}
    <div className="w-full overflow-auto scrollbar-thin rounded-lg border md:max-w-[90vw] border-black/10 dark:border-white/10 bg-raised">
      <table
        {...p}
        className={cn(
          'my-0 w-full table-auto border-separate border-spacing-0 text-sm  ',
          // Last row corners
          '[&_tr:last-child_td]:border-b-0',
          '[&_tr:last-child_td:first-child]:rounded-bl-lg',
          '[&_tr:last-child_td:last-child]:rounded-br-lg',
        )}
      >
        {children}
      </table>
    </div>
  </div>
);

const MdThead = ({ children, ...p }: React.HTMLAttributes<HTMLTableSectionElement>) => (
  <thead {...p}>{children}</thead>
);

const MdTbody = ({ children, ...p }: React.HTMLAttributes<HTMLTableSectionElement>) => (
  <tbody {...p}>{children}</tbody>
);

const MdTr = ({ children, ...p }: React.HTMLAttributes<HTMLTableRowElement>) => (
  <tr {...p}>{children}</tr>
);

/**
 * TH — Perplexity:
 *   border-subtlest p-sm min-w-[48px] break-normal border-b text-left
 *   align-bottom border-r last:border-r-0 font-bold bg-subtle
 */
const MdTh = ({ children, ...p }: React.HTMLAttributes<HTMLTableCellElement>) => (
  <th
    {...p}
    className={cn(
      'p-3 min-w-[48px] break-normal border-b border-r last:border-r-0',
      'border-black/10 dark:border-white/10',
      'text-left align-bottom font-bold bg-subtle text-nero text-sm',
    )}
  >
    {children}
  </th>
);

/**
 * TD — Perplexity:
 *   border-subtlest px-sm min-w-[48px] break-normal border-b border-r last:border-r-0
 */
const MdTd = ({ children, ...p }: React.HTMLAttributes<HTMLTableCellElement>) => (
  <td
    {...p}
    className={cn(
      'px-3 py-2.5 min-w-[48px] break-normal border-b border-r last:border-r-0',
      'border-black/[0.07] dark:border-white/[0.07]',
      'text-nero text-sm align-top',
    )}
  >
    {children}
  </td>
);

/* ─────────────────────────────────────────────────────────────
   Think block
   ───────────────────────────────────────────────────────────── */
const extractText = (node: any): string => {
  if (typeof node === 'string') return node;
  if (typeof node === 'number') return node.toString();
  if (Array.isArray(node)) return node.map(extractText).join('');
  if (node && node.props && node.props.children) return extractText(node.props.children);
  return '';
};

const ThinkTagProcessor = ({
  children,
  thinkingEnded,
}: {
  children: React.ReactNode;
  thinkingEnded: boolean;
}) => <ThinkBox content={extractText(children)} thinkingEnded={thinkingEnded}>{children}</ThinkBox>;

/* ─────────────────────────────────────────────────────────────
   MessageBubbleMarkdown — main export
   ───────────────────────────────────────────────────────────── */

interface MessageBubbleMarkdownProps {
  /** Raw markdown string */
  content: string;
  /** Whether the <think> block has finished streaming */
  thinkingEnded?: boolean;
  /** Extra wrapper classes */
  className?: string;
}

const MessageBubbleMarkdown = ({
  content,
  thinkingEnded = true,
  className,
}: MessageBubbleMarkdownProps) => {
  const options: MarkdownToJSX.Options = {
    renderRule(next, node, _rc, state) {
      if (node.type === RuleType.codeBlock) {
        return (
          <CodeBlock key={state.key} language={node.lang || ''}>
            {node.text}
          </CodeBlock>
        );
      }
      if (node.type === RuleType.codeInline) {
        return <MdCode key={state.key}>{node.text}</MdCode>;
      }
      return next();
    },

    overrides: {
      /* Custom tags */
      think: { component: ThinkTagProcessor, props: { thinkingEnded } },
      citation: { component: Citation },

      /* Headings */
      h1: { component: MdH1 },
      h2: { component: MdH2 },
      h3: { component: MdH3 },
      h4: { component: MdH4 },
      h5: { component: MdH5 },
      h6: { component: MdH6 },

      /* Block elements */
      p: { component: MdP },
      blockquote: { component: MdBlockquote },
      hr: { component: MdHr },

      /* Lists */
      ul: { component: MdUl },
      ol: { component: MdOl },
      li: { component: MdLi },

      /* Inline elements */
      strong: { component: MdStrong },
      em: { component: MdEm },
      a: { component: MdA },
      code: { component: MdCode },

      /* Table */
      table: { component: MdTable },
      thead: { component: MdThead },
      tbody: { component: MdTbody },
      tr: { component: MdTr },
      th: { component: MdTh },
      td: { component: MdTd },
    },
  };

  return (
    /*
      Outer wrapper matches Perplexity's prose container:
          text-base text-foreground (= text-nero here)
        leading-relaxed break-words [word-break:break-word]
        prose-strong:font-bold
        [&_>*:first-child]:mt-0 [&_>*:last-child]:mb-0
    */
    <div
      className={cn(
        'font-neno font-normal text-[1.15rem] leading-[1.6] text-nero',
        'break-words [word-break:break-word]',
        '[&>*:first-child]:mt-0 [&>*:last-child]:mb-0',
        className,
      )}
    >
      <Markdown options={options}>{content}</Markdown>
    </div>
  );
};

export default MessageBubbleMarkdown;
