import type { ReactNode } from 'react';

export type DataTableColumn<TData> = {
  id: string;
  header: ReactNode;
  cell: (row: TData) => ReactNode;
  className?: string;
  headerClassName?: string;

  // Metadata reserved for future functionality
  sorting?: boolean;
  filtering?: boolean;
};

export type DataTablePagination = {
  page: number;
  pageSize: number;
  total: number;
  onPageChange: (page: number) => void;
};

export type DataTableProps<TData> = {
  data: TData[];
  columns: DataTableColumn<TData>[];
  getRowId: (row: TData) => string;
  pagination?: DataTablePagination;
  emptyMessage?: string;
  className?: string;
};
