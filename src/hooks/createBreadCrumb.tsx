import Link from 'next/link';

import { getTranslation } from '@/lib/lang/i18n';

const { t } = getTranslation();

const capitalizeWords = (str: string) =>
  str
    .replaceAll('_', ' ')
    .split(' ')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');

const CreateBreadCrumb = ({ pathname }: { pathname?: string | null }) => {
  const listPathName = (pathname ?? '').split('/').filter(item => item);
  const listPathWithoutSlash = listPathName.map((item, index) => ({
    name: capitalizeWords(t(item)),
    path: '/' + listPathName.slice(0, index + 1).join('/'),
  }));

  return (
    <ul className='flex space-x-2 rtl:space-x-reverse'>
      <li key='home'>
        <Link
          href='/'
          className='text-primary hover:underline ltr:before:mr-2 rtl:before:ml-2'
        >
          Home
        </Link>
      </li>
      {listPathWithoutSlash.map((item, index) => {
        const key = `${item.path}-${index}`;
        if (index === listPathWithoutSlash.length - 1) {
          return (
            <li
              key={key}
              className="before:content-['/'] ltr:before:mr-2 rtl:before:ml-2"
            >
              <span>{item.name}</span>
            </li>
          );
        } else {
          return (
            <li key={key}>
              <span className='ltr:mr-2 rtl:ml-2'>/</span>
              <Link href={item.path} className='text-primary hover:underline'>
                {item.name}
              </Link>
            </li>
          );
        }
      })}
    </ul>
  );
};

export default CreateBreadCrumb;
