'use client';

import { cn } from '@/lib/utils';

interface ApprovalStep {
  role: string;
  status: 'pending' | 'approved' | 'rejected';
  name?: string;
  date?: string;
  catatan?: string;
}

interface LoanApprovalTimelineProps {
  steps: ApprovalStep[];
}

export default function LoanApprovalTimeline({
  steps,
}: LoanApprovalTimelineProps) {
  const defaultSteps: ApprovalStep[] = [
    { role: 'Anggota', status: 'pending' },
    { role: 'Verifikator', status: 'pending' },
    { role: 'Pengurus', status: 'pending' },
    { role: 'Ketua', status: 'pending' },
  ];

  const mergedSteps = defaultSteps.map((ds, idx) => {
    const provided = steps[idx];
    return provided ? { ...ds, ...provided } : ds;
  });

  const getStepIcon = (status: string) => {
    if (status === 'approved') {
      return (
        <svg
          xmlns='http://www.w3.org/2000/svg'
          className='h-5 w-5 text-white'
          viewBox='0 0 20 20'
          fill='currentColor'
        >
          <path
            fillRule='evenodd'
            d='M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z'
            clipRule='evenodd'
          />
        </svg>
      );
    }
    if (status === 'rejected') {
      return (
        <svg
          xmlns='http://www.w3.org/2000/svg'
          className='h-5 w-5 text-white'
          viewBox='0 0 20 20'
          fill='currentColor'
        >
          <path
            fillRule='evenodd'
            d='M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z'
            clipRule='evenodd'
          />
        </svg>
      );
    }
    return (
      <svg
        xmlns='http://www.w3.org/2000/svg'
        className='h-5 w-5 text-white'
        viewBox='0 0 20 20'
        fill='currentColor'
      >
        <path
          fillRule='evenodd'
          d='M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z'
          clipRule='evenodd'
        />
      </svg>
    );
  };

  const getCircleClass = (status: string) => {
    if (status === 'approved') return 'bg-green-500';
    if (status === 'rejected') return 'bg-red-500';
    return 'bg-gray-400';
  };

  const getLineClass = (currentStatus: string) => {
    if (currentStatus === 'approved') return 'bg-green-500';
    return 'bg-gray-300 dark:bg-gray-600';
  };

  return (
    <div>
      {/* Desktop horizontal layout */}
      <div className='hidden md:flex items-start justify-between relative'>
        {mergedSteps.map((step, idx) => (
          <div
            key={idx}
            className='flex flex-col items-center relative'
            style={{ flex: 1 }}
          >
            {/* Connecting line */}
            {idx < mergedSteps.length - 1 && (
              <div
                className={cn(
                  'absolute top-5 h-0.5 z-0',
                  getLineClass(step.status),
                )}
                style={{ left: '50%', right: '-50%', width: '100%' }}
              />
            )}
            {/* Circle */}
            <div
              className={cn(
                'w-10 h-10 rounded-full flex items-center justify-center z-10 relative',
                getCircleClass(step.status),
              )}
            >
              {getStepIcon(step.status)}
            </div>
            {/* Info below */}
            <div className='text-center mt-2 max-w-[120px]'>
              <p className='text-sm font-semibold'>{step.role}</p>
              {step.name && (
                <p className='text-xs text-muted-foreground'>{step.name}</p>
              )}
              {step.date && (
                <p className='text-xs text-muted-foreground'>{step.date}</p>
              )}
              {step.catatan && (
                <p className='text-xs text-muted-foreground italic mt-1'>
                  &quot;{step.catatan}&quot;
                </p>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Mobile vertical layout */}
      <div className='md:hidden space-y-0'>
        {mergedSteps.map((step, idx) => (
          <div key={idx} className='flex items-start gap-3'>
            <div className='flex flex-col items-center'>
              <div
                className={cn(
                  'w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0',
                  getCircleClass(step.status),
                )}
              >
                {getStepIcon(step.status)}
              </div>
              {idx < mergedSteps.length - 1 && (
                <div className={cn('w-0.5 h-12', getLineClass(step.status))} />
              )}
            </div>
            <div className='pb-8'>
              <p className='text-sm font-semibold'>{step.role}</p>
              {step.name && (
                <p className='text-xs text-muted-foreground'>{step.name}</p>
              )}
              {step.date && (
                <p className='text-xs text-muted-foreground'>{step.date}</p>
              )}
              {step.catatan && (
                <p className='text-xs text-muted-foreground italic'>
                  &quot;{step.catatan}&quot;
                </p>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
