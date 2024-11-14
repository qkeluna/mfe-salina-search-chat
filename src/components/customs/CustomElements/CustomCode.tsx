/* eslint-disable react/jsx-no-comment-textnodes */
/* eslint-disable react/button-has-type */
/* eslint-disable no-else-return */
/* eslint-disable import/no-extraneous-dependencies */

import '@/styles/CustomCodeSpan.css';
import '@/styles/scrollbar.css';
import { useState } from 'react';
// @ts-ignore
import { CopyToClipboard } from 'react-copy-to-clipboard';
import Highlight from 'react-highlight';
import '@/styles/CustomPre.css';
import { Button } from '@/components/ui';
import { AiOutlineCopy } from 'react-icons/ai';
import { CheckIcon } from '@radix-ui/react-icons';
import { cn } from '@/lib/utils';

interface Props {
  inline?: boolean;
  className?: string;
  children: React.ReactNode;
  chatId: string;
}

const CustomCode = ({ children, className, inline, chatId }: Props) => {
  const [copyStatus, setCopyStatus] = useState({ [chatId]: 'Copy' });

  const copyToClipboard = () => {
    setCopyStatus({ ...copyStatus, [chatId]: 'Copied!' });
    setTimeout(() => setCopyStatus({ ...copyStatus, [chatId]: 'Copy' }), 3000);
  };

  const match = /language-(\w+)/.exec(className || '');

  if (!inline || match) {
    const codeText = String(children).replace(/\n$/, '');

    return (
      <div className="relative p-4 scrollbar">
        <Highlight className={match ? match[1] : ''}>{codeText}</Highlight>
        <CopyToClipboard text={codeText} onCopy={copyToClipboard}>
          <Button
            id="copy-button-customcode"
            className=" text-xs absolute right-0 top-0 mr-1  flex items-center justify-center rounded-md p-2 text-white opacity-40 transition duration-300  hover:opacity-90"
          >
            {copyStatus[chatId] === 'Copy' ? (
              <div className="flex items-center justify-center gap-1 text-xs">
                <AiOutlineCopy className="text-xs" /> {copyStatus[chatId]}
              </div>
            ) : (
              <div className="flex items-center justify-center gap-1 text-xs">
                <CheckIcon className=" text-green-400 text-xs" />{' '}
                {copyStatus[chatId]}
              </div>
            )}{' '}
          </Button>
        </CopyToClipboard>
      </div>
    );
  }
  return (
    <code
      className={cn(
        '',
        inline && 'rounded-sm text-black !bg-[#e7ebef]',
        className,
      )}
    >
      {children}
    </code>
  );
};

export default CustomCode;
