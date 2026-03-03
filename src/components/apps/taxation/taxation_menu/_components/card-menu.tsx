import Link from 'next/link';
import { FunctionComponent } from 'react';

interface CardMenuProps {
  title: string;
  description: string;
  icon: FunctionComponent<{ className?: string }>;
  path: string;
}

const CardMenu = ({ title, description, icon, path }: CardMenuProps) => {
  return (
    <Link href={path} className='block h-full'>
      <div className='group h-full cursor-pointer rounded-xl border border-white-light bg-white p-6 shadow-sm transition-all duration-300 hover:shadow-lg hover:border-primary/20 dark:border-[#1b2e4b] dark:bg-[#191e3a] dark:hover:border-primary/30'>
        <div className='flex h-full flex-col items-center text-center'>
          <div className='mb-4 flex h-16 w-16 items-center justify-center rounded-lg bg-primary/10 transition-colors duration-300 group-hover:bg-primary/20'>
            {icon({ className: 'w-8 h-8 text-primary' }) as React.ReactElement}
          </div>

          <h3 className='mb-3 text-lg font-semibold text-dark transition-colors duration-300 group-hover:text-primary dark:text-white-light'>
            {title}
          </h3>

          <p className='text-sm text-gray-500 leading-relaxed dark:text-gray-400 line-clamp-3'>
            {description}
          </p>

          <div className='mt-auto pt-4'>
            <div className='inline-flex items-center text-sm font-medium text-primary opacity-0 transition-opacity duration-300 group-hover:opacity-100'>
              Learn more
              <svg
                className='ml-1 h-4 w-4 transition-transform duration-300 group-hover:translate-x-1'
                fill='none'
                viewBox='0 0 24 24'
                stroke='currentColor'
              >
                <path
                  strokeLinecap='round'
                  strokeLinejoin='round'
                  strokeWidth={2}
                  d='M9 5l7 7-7 7'
                />
              </svg>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
};

export default CardMenu;
