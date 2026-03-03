import { Dialog, Transition } from '@headlessui/react';
import { ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { Fragment, useState } from 'react';
import { FaSearch } from 'react-icons/fa';

import { getTranslation } from '@/lib/lang/i18n';

import { placeholders } from '@/constant/common_placeholder';
import { ListMenu } from '@/constant/list_menu';
import { SingleMenu } from '@/helpers/utils/side_menu/menu';

interface MenuItemProps {
  item: SingleMenu;
}

const MenuItem: React.FC<MenuItemProps> = ({ item }) => {
  const { t } = getTranslation();
  const menuContent = (
    <>
      <div className='flex items-center gap-3'>
        <div
          className={`group-hover:bg-primary/20 group-hover:text-primary flex h-8 w-8 items-center border-2 border-[#e5e7eb] dark:border-gray-500 ${
            !item.has_sub_menu && 'bg-white font-bold dark:bg-[#1b2638]'
          } justify-center rounded-lg text-gray-600 dark:text-gray-500`}
        >
          <item.icon className='shrink-0 text-lg' />
        </div>
        <div
          className={`group-hover:text-primary text-gray-800 dark:text-gray-500 ${
            item.has_sub_menu && 'font-bold'
          }`}
        >
          {t(item.label)}
        </div>
      </div>
      {!item.has_sub_menu && (
        <span className='group-hover:text-primary flex items-center justify-center text-gray-500'>
          <ChevronRight size={16} />
        </span>
      )}
    </>
  );

  return (
    <div className='mb-2 space-y-2'>
      {item.has_sub_menu ? (
        <div
          className={`group flex items-center justify-between space-y-2 rounded-lg ${
            !item.has_sub_menu && 'cursor-pointer bg-gray-100 dark:bg-[#1b2638]'
          } p-2`}
        >
          {menuContent}
        </div>
      ) : (
        <Link
          href={item.path}
          className={`group flex items-center justify-between space-y-2 rounded-lg ${
            !item.has_sub_menu && 'cursor-pointer bg-gray-100 dark:bg-[#1b2638]'
          } p-2`}
        >
          {menuContent}
        </Link>
      )}

      {item.has_sub_menu && item.sub_menu && item.sub_menu?.length > 0 && (
        <div className='ml-8 border-l-[1px] border-gray-200 pl-4 dark:border-gray-700'>
          {item.sub_menu?.map((child: SingleMenu, index: number) => (
            <MenuItem key={index} item={child} />
          ))}
        </div>
      )}
    </div>
  );
};

const searchMenu = (menu: SingleMenu[], keyword: string): SingleMenu[] => {
  if (!keyword) return menu;

  return menu
    .map(item => {
      const matches =
        item.label.toLowerCase().includes(keyword.toLowerCase()) ||
        (item.description?.toLowerCase().includes(keyword.toLowerCase()) ??
          false);

      const filteredSubMenu = item.sub_menu
        ? searchMenu(item.sub_menu, keyword)
        : [];

      if (matches || filteredSubMenu.length > 0) {
        return {
          ...item,
          sub_menu: filteredSubMenu,
        };
      }

      return null;
    })
    .filter(item => item !== null) as SingleMenu[];
};

interface IGlobalSearchProps {
  modalOpen: boolean;
  setModalOpen: (value: boolean) => void;
}
const ModalGlobalSearch = ({ modalOpen, setModalOpen }: IGlobalSearchProps) => {
  const [keyword, setKeyword] = useState('');

  const filteredContent = searchMenu(ListMenu, keyword);

  return (
    <Transition appear show={modalOpen} as={Fragment}>
      <Dialog
        as='div'
        open={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setKeyword('');
        }}
      >
        <Transition.Child
          as={Fragment}
          enter='ease-out duration-300'
          enterFrom='opacity-0'
          enterTo='opacity-100'
          leave='ease-in duration-200'
          leaveFrom='opacity-100'
          leaveTo='opacity-0'
        >
          <div className='fixed inset-0' />
        </Transition.Child>
        <div
          id='slideIn_down_modal'
          className='fixed inset-0 z-[998] overflow-y-auto bg-[black]/60'
        >
          <div className='mb-4 flex min-h-screen items-start justify-center px-4'>
            <Dialog.Panel className='panel animate__animated animate__slideInDown dark:text-white-dark my-8 w-full max-w-4xl overflow-hidden rounded-lg border-0 p-0 text-black'>
              <div className='flex items-center justify-between bg-[#fbfbfb] px-5 py-3 dark:bg-[#121c2c]'>
                <div className='flex items-center'>
                  <FaSearch />
                  <input
                    type='text'
                    value={keyword}
                    onChange={e => setKeyword(e.target.value)}
                    className='form-input dark:text-white-dark w-full flex-1 border-none bg-transparent focus:border-0 focus:ring-0 dark:bg-transparent'
                    placeholder={placeholders.general.search}
                  />
                </div>
                <button
                  onClick={() => {
                    setModalOpen(false);
                    setKeyword('');
                  }}
                  type='button'
                  className='hover:text-dark bg rounded-md border-2 border-[#e5e7eb] bg-white p-[2px] text-[10px] font-bold text-black dark:border-gray-500'
                >
                  {/* <IconX /> */}
                  ESC
                </button>
              </div>
              <div className='mb-4 overflow-y-auto p-5'>
                <div className='max-h-[80vh] space-y-5'>
                  {filteredContent.map((item, index) => (
                    <MenuItem key={index} item={item} />
                  ))}
                  {filteredContent.length === 0 && (
                    <div className='flex h-[280px] items-center justify-center text-center text-gray-500 dark:text-gray-400'>
                      No results found for &nbsp;
                      <span className='font-bold'>"{keyword}"</span>
                    </div>
                  )}
                </div>
              </div>
            </Dialog.Panel>
          </div>
        </div>
      </Dialog>
    </Transition>
  );
};

export default ModalGlobalSearch;
