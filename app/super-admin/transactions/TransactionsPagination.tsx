'use client';

import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react';

interface TransactionsPaginationProps {
  totalItems: number;
  itemsPerPage: number;
  currentPage: number;
  onPageChange?: (page: number) => void;
}

export default function TransactionsPagination({ totalItems, itemsPerPage, currentPage, onPageChange }: TransactionsPaginationProps) {
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const startItem = (currentPage - 1) * itemsPerPage + 1;
  const endItem = Math.min(currentPage * itemsPerPage, totalItems);

  const getPageNumbers = () => {
    const pages: (number | string)[] = [];
    const maxVisible = 5;

    if (totalPages <= maxVisible) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      pages.push(1);
      if (currentPage > 3) pages.push('...');
      const start = Math.max(2, currentPage - 1);
      const end = Math.min(totalPages - 1, currentPage + 1);
      for (let i = start; i <= end; i++) pages.push(i);
      if (currentPage < totalPages - 2) pages.push('...');
      pages.push(totalPages);
    }
    return pages;
  };

  return (
    <div className="mt-1.5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between select-none">
      <div className="text-[10.5px] font-semibold text-slate-400">Showing {startItem} to {endItem} of {totalItems.toLocaleString()} transactions</div>
      <div className="flex items-center gap-1.5">
        <div className="flex items-center gap-0.5">
          <button type="button" onClick={() => onPageChange?.(1)} disabled={currentPage === 1} className="h-6 w-6 inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-400 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 transition"><ChevronsLeft className="h-3.5 w-3.5" /></button>
          <button type="button" onClick={() => onPageChange?.(Math.max(currentPage - 1, 1))} disabled={currentPage === 1} className="h-6 w-6 inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-400 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 transition"><ChevronLeft className="h-3.5 w-3.5" /></button>
          {getPageNumbers().map((page, index) => page === '...' ? (<span key={`dots-${index}`} className="px-1 text-[10px] text-gray-400">...</span>) : (
            <button key={page} type="button" onClick={() => onPageChange?.(page as number)} className={`h-6 w-6 inline-flex items-center justify-center rounded-lg text-[10px] font-semibold transition ${currentPage === page ? 'bg-purple-600 text-white font-extrabold shadow-sm shadow-purple-100' : 'text-slate-500 border border-slate-200 bg-white hover:bg-slate-50'}`}>{page}</button>
          ))}
          <button type="button" onClick={() => onPageChange?.(Math.min(currentPage + 1, totalPages))} disabled={currentPage === totalPages} className="h-6 w-6 inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-400 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 transition"><ChevronRight className="h-3.5 w-3.5" /></button>
          <button type="button" onClick={() => onPageChange?.(totalPages)} disabled={currentPage === totalPages} className="h-6 w-6 inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-400 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 transition"><ChevronsRight className="h-3.5 w-3.5" /></button>
        </div>
        <div className="flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 h-6 shadow-2xs">
          <span className="text-[10px] font-bold text-slate-600">10</span>
          <span className="text-[9.5px] font-medium text-slate-400">/ page</span>
        </div>
      </div>
    </div>
  );
}
