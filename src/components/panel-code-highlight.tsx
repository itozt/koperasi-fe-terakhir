'use client';
import { Code } from 'lucide-react';
import React, { ReactNode, useState } from 'react';

import CodeHighlight from '@/components/highlight';

interface PanelCodeHighlightProps {
  children: ReactNode;
  title?: string;
  codeHighlight?: string;
  id?: string;
  className?: string;
}

const PanelCodeHighlight = ({
  children,
  title,
  codeHighlight,
  id,
  className = '',
}: PanelCodeHighlightProps) => {
  const [toggleCode, setToggleCode] = useState(false);
  return (
    <div className={`panel ${className}`} id={id}>
      <div className='mb-5 flex items-center justify-between'>
        <h5 className='dark:text-white-light text-lg font-semibold'>{title}</h5>
        <button
          type='button'
          className='font-semibold hover:text-gray-400 dark:text-gray-400 dark:hover:text-gray-600'
          onClick={() => setToggleCode(!toggleCode)}
        >
          <span className='flex items-center'>
            <Code className='me-2' />
            Code
          </span>
        </button>
      </div>
      {children}
      {toggleCode && (
        <CodeHighlight>
          <pre className='language-xml'>{codeHighlight}</pre>
        </CodeHighlight>
      )}
    </div>
  );
};

export default PanelCodeHighlight;
