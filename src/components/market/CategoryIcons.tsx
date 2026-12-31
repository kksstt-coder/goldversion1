import { Bitcoin, LayoutGrid } from 'lucide-react';
import type { Category } from '@/lib/market-data';
export function CategoryIcon({ category }: { category: Category }) {
  const Icon = category === 'crypto' ? Bitcoin : LayoutGrid;
  return <Icon className="size-30" aria-hidden="true" />;
}
