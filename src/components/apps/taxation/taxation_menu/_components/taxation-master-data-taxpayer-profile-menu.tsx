import { getTranslation } from '@/lib/lang/i18n';

import CardMenu from '@/components/apps/taxation/taxation_menu/_components/card-menu';

import { ListMenu } from '@/constant/list_menu';
import { SingleMenu } from '@/helpers/utils/side_menu/menu';

const TaxationMasterTaxpayerProfileDataMenu = () => {
  const { t } = getTranslation();

  const TaxationMenu: SingleMenu | undefined = ListMenu.find(
    menu => menu.label === 'taxation',
  );

  const MasterDataSubMenu = TaxationMenu?.sub_menu?.find(
    submenu => submenu.label === 'master_data_setup',
  );

  const TaxpayerProfileSubMenu = MasterDataSubMenu?.sub_menu?.find(
    submenu => submenu.label === 'taxpayer_profile',
  );

  return (
    <div className='panel border-white-light px-0 shadow-md'>
      <div className='border-b border-white-light px-6 py-6 dark:border-[#1b2e4b]'>
        <div className='text-center'>
          <h2 className='text-2xl font-bold text-dark dark:text-white-light'>
            {t('taxpayer_profile_title')}
          </h2>
          <p className='mt-2 text-sm text-gray-500 dark:text-gray-400'>
            {t('taxpayer_profile_description')}
          </p>
        </div>
      </div>
      <div className='p-6'>
        <div className='grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'>
          {TaxpayerProfileSubMenu?.sub_menu?.map((menu, index) => {
            return (
              <CardMenu
                key={index}
                title={t(menu.label)}
                description={t(
                  menu.description ||
                    'Manage taxpayer information and profiles efficiently.',
                )}
                icon={menu.icon}
                path={menu.path}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default TaxationMasterTaxpayerProfileDataMenu;
