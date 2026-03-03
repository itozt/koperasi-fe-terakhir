'use client';

import {
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
} from 'lucide-react';
import * as React from 'react';
import { DayButton, DayPicker, getDefaultClassNames } from 'react-day-picker';

import { cn } from '@/lib/utils';

import { Button, buttonVariants } from '@/components/ui/button';

function Calendar({
  className,
  classNames,
  showOutsideDays = true,
  captionLayout = 'label',
  buttonVariant = 'ghost',
  formatters,
  components,
  ...props
}: React.ComponentProps<typeof DayPicker> & {
  buttonVariant?: React.ComponentProps<typeof Button>['variant'];
}) {
  const defaultClassNames = getDefaultClassNames();

  return (
    <DayPicker
      showOutsideDays={showOutsideDays}
      className={cn(
        'bg-white dark:bg-stone-950 text-stone-900 dark:text-stone-100 group/calendar px-1.5 py-3 [--cell-size:0.75rem] [[data-slot=card-content]_&]:bg-transparent [[data-slot=popover-content]_&]:bg-transparent rounded-lg',
        String.raw`rtl:**:[.rdp-button\_next>svg]:rotate-180`,
        String.raw`rtl:**:[.rdp-button\_previous>svg]:rotate-180`,
        className,
      )}
      captionLayout={captionLayout}
      formatters={{
        formatMonthDropdown: date =>
          date.toLocaleString('default', { month: 'short' }),
        ...formatters,
      }}
      classNames={{
        root: cn('w-fit', defaultClassNames.root),
        months: cn(
          'relative flex flex-col gap-1 md:flex-row',
          defaultClassNames.months,
        ),
        month: cn(
          'flex w-full flex-col gap-2 bg-transparent',
          defaultClassNames.month,
        ),
        nav: cn(
          'absolute inset-x-0 top-0 flex w-full items-center justify-between gap-1 px-1',
          defaultClassNames.nav,
        ),
        button_previous: cn(
          buttonVariants({ variant: buttonVariant }),
          'h-6 w-6 select-none p-0 aria-disabled:opacity-50 text-stone-400 dark:text-stone-500 hover:text-stone-900 dark:hover:text-stone-100 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors rounded-sm',
          defaultClassNames.button_previous,
        ),
        button_next: cn(
          buttonVariants({ variant: buttonVariant }),
          'h-6 w-6 select-none p-0 aria-disabled:opacity-50 text-stone-400 dark:text-stone-500 hover:text-stone-900 dark:hover:text-stone-100 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors rounded-sm',
          defaultClassNames.button_next,
        ),
        month_caption: cn(
          'flex h-7 w-full items-center justify-center px-6 mb-0.5',
          defaultClassNames.month_caption,
        ),
        dropdowns: cn(
          'flex h-7 w-full items-center justify-center gap-1.5 text-xs font-medium',
          defaultClassNames.dropdowns,
        ),
        dropdown_root: cn(
          'has-focus:border-orange-500 border-stone-300 dark:border-stone-700 bg-transparent dark:bg-stone-900 has-focus:ring-orange-500/30 has-focus:ring-2 relative rounded-sm border px-2 py-0.5 text-xs transition-all',
          defaultClassNames.dropdown_root,
        ),
        dropdown: cn(
          'bg-white dark:bg-stone-950 absolute inset-0 opacity-0',
          defaultClassNames.dropdown,
        ),
        caption_label: cn(
          'select-none font-medium text-stone-900 dark:text-stone-100',
          captionLayout === 'label'
            ? 'text-xs'
            : '[&>svg]:text-stone-400 dark:[&>svg]:text-stone-500 flex h-6 items-center gap-0.5 rounded-sm pl-1.5 pr-1 text-xs [&>svg]:size-2.5',
          defaultClassNames.caption_label,
        ),
        table: 'w-full border-collapse bg-transparent',
        weekdays: cn('flex mb-0 bg-transparent', defaultClassNames.weekdays),
        weekday: cn(
          'text-stone-500 dark:text-stone-400 flex-1 select-none text-[0.6rem] font-medium bg-transparent !py-0.5 !px-1.5 text-center',
          defaultClassNames.weekday,
        ),
        week: cn('flex w-full bg-transparent border-0', defaultClassNames.week),
        week_number_header: cn(
          'w-[--cell-size] select-none',
          defaultClassNames.week_number_header,
        ),
        week_number: cn(
          'text-muted-foreground select-none text-[0.8rem]',
          defaultClassNames.week_number,
        ),
        day: cn(
          'group/day relative h-full w-full select-none text-center !py-0.5 !px-1.5',
          defaultClassNames.day,
        ),
        range_start: cn(
          'bg-accent rounded-l-md',
          defaultClassNames.range_start,
        ),
        range_middle: cn('rounded-none', defaultClassNames.range_middle),
        range_end: cn('bg-accent rounded-r-md', defaultClassNames.range_end),
        today: cn('font-semibold', defaultClassNames.today),
        outside: cn(
          'text-stone-400 dark:text-stone-600 aria-selected:text-stone-400 dark:aria-selected:text-stone-600 opacity-40',
          defaultClassNames.outside,
        ),
        disabled: cn(
          'text-stone-400 dark:text-stone-600 opacity-50 cursor-not-allowed',
          defaultClassNames.disabled,
        ),
        hidden: cn('invisible', defaultClassNames.hidden),
        ...classNames,
      }}
      components={{
        Root: ({ className, rootRef, ...props }) => {
          return (
            <div
              data-slot='calendar'
              ref={rootRef}
              className={cn(className)}
              {...props}
            />
          );
        },
        Chevron: ({ className, orientation, ...props }) => {
          if (orientation === 'left') {
            return (
              <ChevronLeftIcon className={cn('size-4', className)} {...props} />
            );
          }

          if (orientation === 'right') {
            return (
              <ChevronRightIcon
                className={cn('size-4', className)}
                {...props}
              />
            );
          }

          return (
            <ChevronDownIcon className={cn('size-4', className)} {...props} />
          );
        },
        DayButton: CalendarDayButton,
        WeekNumber: ({ children, ...props }) => {
          return (
            <td {...props}>
              <div className='flex size-[--cell-size] items-center justify-center text-center'>
                {children}
              </div>
            </td>
          );
        },
        ...components,
      }}
      {...props}
    />
  );
}

function CalendarDayButton({
  className,
  day,
  modifiers,
  ...props
}: React.ComponentProps<typeof DayButton>) {
  const defaultClassNames = getDefaultClassNames();

  const ref = React.useRef<HTMLButtonElement>(null);
  React.useEffect(() => {
    if (modifiers.focused) ref.current?.focus();
  }, [modifiers.focused]);

  return (
    <Button
      ref={ref}
      variant='ghost'
      size='icon'
      data-day={day.date.toLocaleDateString()}
      data-selected-single={
        modifiers.selected &&
        !modifiers.range_start &&
        !modifiers.range_end &&
        !modifiers.range_middle
      }
      data-range-start={modifiers.range_start}
      data-range-end={modifiers.range_end}
      data-range-middle={modifiers.range_middle}
      className={cn(
        'h-6 w-6 p-0 font-normal text-xs aria-selected:opacity-100 hover:bg-stone-100 dark:hover:bg-stone-800 hover:text-stone-900 dark:hover:text-stone-100 rounded-sm transition-all duration-150 data-[selected-single=true]:bg-stone-200 dark:data-[selected-single=true]:bg-stone-700 data-[selected-single=true]:text-stone-900 dark:data-[selected-single=true]:text-stone-100 data-[selected-single=true]:rounded-sm data-[range-middle=true]:bg-orange-100 dark:data-[range-middle=true]:bg-orange-900/30 data-[range-middle=true]:text-orange-600 dark:data-[range-middle=true]:text-orange-400 data-[range-start=true]:bg-orange-500 data-[range-start=true]:text-white data-[range-end=true]:bg-orange-500 data-[range-end=true]:text-white group-data-[focused=true]/day:border-orange-500 group-data-[focused=true]/day:ring-orange-500/50 group-data-[focused=true]/day:relative group-data-[focused=true]/day:z-10 group-data-[focused=true]/day:ring-2 text-stone-700 dark:text-stone-300',
        defaultClassNames.day,
        className,
      )}
      {...props}
    />
  );
}

export { Calendar, CalendarDayButton };
