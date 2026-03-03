import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

const statusMap: Record<
  string,
  {
    label: string;
    variant:
      | 'default'
      | 'secondary'
      | 'destructive'
      | 'outline'
      | 'success'
      | 'warning'
      | 'info';
  }
> = {
  draft: { label: 'Draft', variant: 'secondary' },
  dihitung: { label: 'Sudah Dihitung', variant: 'info' },
  disetujui: { label: 'Disetujui RAT', variant: 'warning' },
  didistribusikan: { label: 'Sudah Didistribusikan', variant: 'success' },
  belum_dibayar: { label: 'Belum Dibayar', variant: 'destructive' },
  sudah_dibayar: { label: 'Sudah Dibayar', variant: 'success' },
  sebagian: { label: 'Dibayar Sebagian', variant: 'warning' },
};

interface SHUStatusBadgeProps {
  status: string;
  className?: string;
}

export default function SHUStatusBadge({
  status,
  className,
}: SHUStatusBadgeProps) {
  const config = statusMap[status] || {
    label: status,
    variant: 'secondary' as const,
  };
  return (
    <Badge variant={config.variant} className={cn(className)}>
      {config.label}
    </Badge>
  );
}
