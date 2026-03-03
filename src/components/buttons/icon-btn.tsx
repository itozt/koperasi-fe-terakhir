'use client';

import React from 'react';

interface IconBtnProps {
  title: string;
  onClick?: () => void;
  disabled?: boolean;
  className?: string;
  children: React.ReactNode;
}

const IconBtn: React.FC<IconBtnProps> = ({
  children,
  title,
  onClick,
  disabled,
  className,
}) => (
  <button
    type='button'
    aria-label={title}
    title={title}
    disabled={disabled}
    onClick={onClick}
    className={`btn btn-outline-secondary btn-sm p-2 rounded-full ${
      className ?? ''
    }`}
  >
    {children}
  </button>
);

export default IconBtn;
