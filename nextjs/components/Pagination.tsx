'use client';

interface PaginationProps {
  currentPage: number;
  lastPage: number;
  onPageChange: (page: number) => void;
}

export default function Pagination({ currentPage, lastPage, onPageChange }: PaginationProps) {
  if (lastPage <= 1) return null;

  // Buat array nomor halaman yang akan ditampilkan
  const pages: number[] = [];
  const maxVisible = 5;
  let startPage = Math.max(1, currentPage - Math.floor(maxVisible / 2));
  let endPage = Math.min(lastPage, startPage + maxVisible - 1);

  // Adjust start jika end sudah di batas
  if (endPage - startPage + 1 < maxVisible) {
    startPage = Math.max(1, endPage - maxVisible + 1);
  }

  for (let i = startPage; i <= endPage; i++) {
    pages.push(i);
  }

  return (
    <div className="flex justify-center mt-6">
      <div className="join">
        {/* Tombol Previous */}
        <button
          className="join-item btn btn-sm"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1}
        >
          «
        </button>

        {/* Halaman pertama jika tidak terlihat */}
        {startPage > 1 && (
          <>
            <button
              className="join-item btn btn-sm"
              onClick={() => onPageChange(1)}
            >
              1
            </button>
            {startPage > 2 && (
              <button className="join-item btn btn-sm btn-disabled">...</button>
            )}
          </>
        )}

        {/* Nomor halaman */}
        {pages.map((page) => (
          <button
            key={page}
            className={`join-item btn btn-sm ${page === currentPage ? 'btn-active btn-primary' : ''}`}
            onClick={() => onPageChange(page)}
          >
            {page}
          </button>
        ))}

        {/* Halaman terakhir jika tidak terlihat */}
        {endPage < lastPage && (
          <>
            {endPage < lastPage - 1 && (
              <button className="join-item btn btn-sm btn-disabled">...</button>
            )}
            <button
              className="join-item btn btn-sm"
              onClick={() => onPageChange(lastPage)}
            >
              {lastPage}
            </button>
          </>
        )}

        {/* Tombol Next */}
        <button
          className="join-item btn btn-sm"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === lastPage}
        >
          »
        </button>
      </div>
    </div>
  );
}
