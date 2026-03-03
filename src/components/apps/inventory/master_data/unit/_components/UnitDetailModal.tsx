import { Box, FileText, Hash, Layers, Scale, Tag } from 'lucide-react';
import React from 'react';
import { useTranslation } from 'react-i18next';

import { useGetUnitById } from '@/hooks/inventory/master_data/unit/useGetUnitById';

import {
 Dialog,
 DialogContent,
 DialogHeader,
 DialogTitle,
} from '@/components/ui/dialog';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';

import { formatQuantityDisplay } from '@/helpers/utils/common/sanitazion';
import { UnitCategory } from '@/helpers/utils/inventory/master_data/unit/unit';

interface UnitDetailModalProps {
 open: boolean;
 onOpenChange: (open: boolean) => void;
 id: number | null;
}

const getCategoryIcon = (category: UnitCategory) => {
 switch (category) {
 case UnitCategory.WEIGHT:
 case UnitCategory.MASS:
 return Scale;
 case UnitCategory.VOLUME:
 return Box;
 case UnitCategory.LENGTH:
 case UnitCategory.AREA:
 return Layers;
 default:
 return Tag;
 }
};

const getCategoryColor = (category: UnitCategory) => {
 switch (category) {
 case UnitCategory.WEIGHT:
 case UnitCategory.MASS:
 return 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 border-blue-200 dark:border-blue-800';
 case UnitCategory.VOLUME:
 return 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400 border-purple-200 dark:border-purple-800';
 case UnitCategory.LENGTH:
 case UnitCategory.AREA:
 return 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 border-green-200 dark:border-green-800';
 case UnitCategory.TEMPERATURE:
 return 'bg-[var(--add-save-button)]/10 text-[var(--add-save-button)] border-[var(--add-save-button)]/20';
 case UnitCategory.TIME:
 return 'bg-teal-100 dark:bg-teal-900/30 text-teal-700 dark:text-teal-400 border-teal-200 dark:border-teal-800';
 default:
 return 'bg-[var(--background-tabel)]/30 text-[var(--font-teks-standar)] dark:text-[var(--font-teks-tipis)] border-[var(--garis-tabel-stroke-button)]';
 }
};

const UnitDetailModal: React.FC<UnitDetailModalProps> = ({
 open,
 onOpenChange,
 id,
}) => {
 const { t } = useTranslation();
 const { data: unit, isLoading } = useGetUnitById(id);

 if (!open) return null;

 return (
 <Dialog open={open} onOpenChange={onOpenChange}>
 <DialogContent className='max-w-5xl max-h-[90vh] flex flex-col p-0 overflow-hidden gap-0'>
 <DialogHeader className='px-6 py-5 border-b border-[var(--garis-tabel-stroke-button)] bg-[var(--color-background-panel)] shrink-0'>
 <div className='flex items-center gap-3'>
 <div className='flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--add-save-button)]/10 border border-[var(--add-save-button)]/20'>
 <Box className='h-6 w-6 text-[var(--add-save-button)]' />
 </div>
 <div className='flex-1'>
 <DialogTitle className='text-2xl font-bold text-[var(--font-teks-tebal)]'>
 {t('unit_details')}
 </DialogTitle>
 <div className='flex items-center gap-2 mt-1'>
 <p className='text-base font-mono font-bold text-[var(--add-save-button)]'>
 {unit?.code || '-'}
 </p>
 {unit?.base_unit && (
 <span className='inline-flex items-center gap-1 rounded-full bg-green-100 dark:bg-green-900/30 px-2 py-0.5 text-xs font-bold text-green-700 dark:text-green-400 border border-green-200 dark:border-green-800'>
 <Hash className='h-3 w-3' />
 {t('base_unit')}
 </span>
 )}
 </div>
 </div>
 </div>
 </DialogHeader>

 <div className='p-6 bg-[var(--color-background-panel)] flex-1 overflow-y-auto'>
 {isLoading ? (
 <div className='space-y-6'>
 <div className='grid grid-cols-2 gap-4'>
 <Skeleton className='h-32 w-full rounded-xl' />
 <Skeleton className='h-32 w-full rounded-xl' />
 </div>
 <Skeleton className='h-48 w-full rounded-xl' />
 </div>
 ) : unit ? (
 <div className='space-y-6 mt-6'>
 {/* Main Information Cards */}
 <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 rounded-xl border border-[var(--garis-tabel-stroke-button)] bg-[var(--background-tabel)] p-6 shadow-sm'>
 {/* Code */}
 <div className='flex items-start gap-3'>
 <div className='mt-1 flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10'>
 <Hash className='h-4 w-4 text-primary' />
 </div>
 <div className='flex-1'>
 <p className='text-xs font-bold uppercase tracking-wide text-muted-foreground'>
 {t('code')}
 </p>
 <p className='mt-1 font-mono text-base font-bold text-foreground'>
 {unit.code}
 </p>
 </div>
 </div>

 {/* Name */}
 <div className='flex items-start gap-3'>
 <div className='mt-1 flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10'>
 <FileText className='h-4 w-4 text-primary' />
 </div>
 <div className='flex-1'>
 <p className='text-xs font-bold uppercase tracking-wide text-muted-foreground'>
 {t('name')}
 </p>
 <p className='mt-1 text-base font-semibold text-foreground'>
 {unit.name}
 </p>
 </div>
 </div>

 {/* Symbol */}
 <div className='flex items-start gap-3'>
 <div className='mt-1 flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10'>
 <Tag className='h-4 w-4 text-primary' />
 </div>
 <div className='flex-1'>
 <p className='text-xs font-bold uppercase tracking-wide text-muted-foreground'>
 {t('symbol')}
 </p>
 <p className='mt-1 text-xl font-bold text-foreground font-mono'>
 {unit.symbol || '-'}
 </p>
 </div>
 </div>

 {/* Conversion Factor */}
 <div className='flex items-start gap-3'>
 <div className='mt-1 flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10'>
 <Scale className='h-4 w-4 text-primary' />
 </div>
 <div className='flex-1'>
 <p className='text-xs font-bold uppercase tracking-wide text-muted-foreground'>
 {t('conversion_factor')}
 </p>
 <p className='mt-1 font-mono text-base font-bold text-foreground'>
 {formatQuantityDisplay(unit.conversion_factor ?? 0)}
 </p>
 {unit.base_unit && (
 <p className='mt-1 text-xs text-green-600 dark:text-green-400 font-medium'>
 {t('base_unit')}
 </p>
 )}
 </div>
 </div>

 {/* Category */}
 <div className='flex items-start gap-3'>
 <div className='mt-1 flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10'>
 <Layers className='h-4 w-4 text-primary' />
 </div>
 <div className='flex-1'>
 <p className='text-xs font-bold uppercase tracking-wide text-muted-foreground'>
 {t('category')}
 </p>
 <div className='mt-2'>
 <span
 className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-bold border-2 ${getCategoryColor(unit.category)}`}
 >
 {React.createElement(getCategoryIcon(unit.category), {
 className: 'h-4 w-4',
 })}
 {t(`unit_category_${unit.category.toLowerCase()}`)}
 </span>
 </div>
 </div>
 </div>
 </div>

 {/* Description Box */}
 {unit.description && (
 <>
 <Separator className='my-6' />
 <div className='rounded-xl border border-[var(--garis-tabel-stroke-button)] bg-[var(--background-tabel)] p-5 shadow-sm'>
 <div className='mb-3 flex items-center gap-2'>
 <FileText className='h-4 w-4 text-primary' />
 <p className='text-xs font-bold uppercase tracking-wide text-muted-foreground'>
 {t('description')}
 </p>
 </div>
 <p className='text-base leading-relaxed text-foreground'>
 {unit.description}
 </p>
 </div>
 </>
 )}

 {/* Conversion Information */}
 <div className='rounded-xl border border-blue-200 dark:border-blue-800/50 bg-blue-50/50 dark:bg-blue-900/10 p-6 shadow-sm'>
 <div className='mb-4 flex items-center gap-2.5'>
 <div className='flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 dark:bg-blue-500 shadow-sm'>
 <Scale className='h-4 w-4 text-white' />
 </div>
 <p className='text-base font-bold uppercase tracking-wide text-blue-700 dark:text-blue-400'>
 {t('conversion_info')}
 </p>
 </div>
 <div className='space-y-3'>
 <div className='flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 rounded-lg bg-[var(--color-background-panel)] p-4 border border-blue-100 dark:border-blue-900/50 shadow-sm'>
 <span className='text-sm font-bold text-[var(--font-teks-standar)]'>
 {t('conversion_rate')}:
 </span>
 <div className='flex items-center gap-2'>
 <span className='font-mono text-lg font-bold text-blue-700 dark:text-blue-300'>
 1 {unit.symbol}
 </span>
 <span className='text-[var(--font-teks-tipis)]'>
 =
 </span>
 <span className='font-mono text-lg font-bold text-blue-700 dark:text-blue-300'>
 {formatQuantityDisplay(unit.conversion_factor ?? 0)}
 </span>
 <span className='text-sm text-[var(--font-teks-tipis)]'>
 {t('base_unit_label')}
 </span>
 </div>
 </div>
 {unit.base_unit && (
 <div className='flex items-center gap-3 rounded-lg bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 p-4 shadow-sm'>
 <div className='flex h-7 w-7 items-center justify-center rounded-full bg-green-600 dark:bg-green-500 shadow-sm'>
 <Hash className='h-4 w-4 text-white' />
 </div>
 <div className='flex-1'>
 <span className='text-sm font-bold text-green-700 dark:text-green-400'>
 {t('this_is_base_unit')}
 </span>
 <p className='text-xs text-green-600 dark:text-green-500 mt-0.5'>
 {t('base_unit_description')}
 </p>
 </div>
 </div>
 )}
 </div>
 </div>
 </div>
 ) : (
 <div className='flex h-64 flex-col items-center justify-center text-center'>
 <div className='rounded-full bg-muted p-4'>
 <Box className='h-8 w-8 text-muted-foreground' />
 </div>
 <h3 className='mt-4 text-lg font-semibold'>
 {t('no_data_found')}
 </h3>
 <p className='text-sm text-muted-foreground'>
 {t('unit_not_found_desc')}
 </p>
 </div>
 )}
 </div>
 </DialogContent>
 </Dialog>
 );
};

export default UnitDetailModal;
