import Skeleton from '@/components/Skeleton';

const LoadingDetailPage = () => {
  return (
    <div className='panel border-white-light h-full px-0 animate-pulse'>
      <div className='mb-5 flex flex-col gap-8 px-5 md:flex-row md:items-start'>
        <div className='w-full'>
          <div className='flex flex-col gap-4'>
            <div className='flex items-center gap-4'>
              <Skeleton className='h-8 w-40 rounded' />
              <Skeleton className='h-6 w-16 rounded' />
            </div>
            <div className='grid grid-cols-2 gap-6 mt-4'>
              <div className='space-y-4'>
                <Skeleton className='h-5 w-24 rounded' />
                <Skeleton className='h-10 w-full rounded-md' />
              </div>
              <div className='space-y-4'>
                <Skeleton className='h-5 w-24 rounded' />
                <Skeleton className='h-10 w-full rounded-md' />
              </div>
            </div>
            <div className='mt-8'>
              <Skeleton className='h-5 w-32 rounded' />
              <Skeleton className='h-24 w-full rounded-md mt-2' />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoadingDetailPage;
