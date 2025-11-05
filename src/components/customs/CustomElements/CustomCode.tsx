/* eslint-disable react/jsx-no-comment-textnodes */
/* eslint-disable react/button-has-type */
/* eslint-disable no-else-return */
/* eslint-disable import/no-extraneous-dependencies */

import { copyText } from '@/lib/helpers/copyText';
import { cn } from '@/lib/utils';
import '@/styles/CustomCodeSpan.css';
import '@/styles/CustomPre.css';
import '@/styles/scrollbar.css';
import { useState } from 'react';
import Highlight from 'react-highlight';

interface Props {
  inline?: boolean;
  className?: string;
  children: React.ReactNode;
  chatId?: string;
}

const CustomCode = ({
  children,
  className,
  inline,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  chatId: _chatId,
}: Props) => {
  const [isCopied, setIsCopied] = useState(false);

  // Helper function to extract text content from ReactNode
  const extractTextContent = (node: React.ReactNode): string => {
    if (typeof node === 'string') {
      return node;
    }
    if (typeof node === 'number') {
      return String(node);
    }
    if (Array.isArray(node)) {
      return node.map(extractTextContent).join('');
    }
    if (node && typeof node === 'object' && 'props' in node) {
      // Handle React elements
      if ('children' in node.props) {
        return extractTextContent(node.props.children);
      }
      return '';
    }
    return '';
  };

  // Format code text: extract content and preserve formatting
  const getCodeText = (): string => {
    const text = extractTextContent(children);
    // Remove trailing newline if present, but preserve all other formatting
    return text.replace(/\n$/, '');
  };

  const handleCopyClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();

    const codeText = getCodeText();
    copyText(codeText, 'Code copied to clipboard!');

    setIsCopied(true);
    setTimeout(() => {
      setIsCopied(false);
    }, 2000);
  };

  const match = /language-(\w+)/.exec(className || '');

  if (!inline || match) {
    const codeText = getCodeText();

    return (
      <div className="custom-code-block relative">
        <Highlight className={match ? match[1] : ''}>{codeText}</Highlight>
        <button
          type="button"
          onClick={handleCopyClick}
          className={cn('custom-code-block-copy-button', isCopied && 'copied')}
          aria-label="Copy code"
        >
          {isCopied ? (
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="20 6 9 17 4 12" />
            </svg>
          ) : (
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
              <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
            </svg>
          )}
        </button>
      </div>
    );
  }
  return (
    <code
      className={cn(
        '',
        inline && 'rounded-sm !bg-[#e7ebef] text-black',
        className,
      )}
    >
      {children}
    </code>
  );
};

export default CustomCode;
