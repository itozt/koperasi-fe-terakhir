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
    <Link href={path}>
      <div className='mb-5 flex items-center justify-center'>
        <div className='border-stroke group w-full rounded border bg-panel from-cyan-500 to-blue-500 shadow-md transition duration-1000 hover:bg-gradient-to-r dark:shadow-none'>
          <div className='flex flex-col items-center justify-between p-5 group-hover:translate-y-[-30%] sm:flex-row'>
            <div className='flex-1 text-center sm:text-left ltr:sm:pl-5 rtl:sm:pr-5'>
              <div className='mb-2 flex justify-center group-hover:opacity-0 '>
                {
                  icon({
                    className: 'w-10 h-10 text-primary',
                  }) as React.ReactElement
                }
              </div>
              <h5 className='text-center text-[18px] font-semibold text-font-teks-tebal'>
                {title}
              </h5>
              <div className='mt-2 text-center opacity-0 group-hover:opacity-100'>
                <p className='dark:text-white-light text-white'>
                  {description}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
};

export default CardMenu;
