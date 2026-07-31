import {
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
  Pagination as ShadcnPagination,
} from "@/components/shadcn";

type PaginationProps = {
  currentPage: number;
  pageCount: number;
  paginationType?: "numeric" | "text";
  pageToShow?: number;
  onPageChange?: (page: number) => void;
};

export const Pagination = ({ currentPage, pageCount, pageToShow = 3, paginationType = "text", onPageChange }: PaginationProps) => {
  const handlePageChange = (page: number) => {
    if (onPageChange) {
      onPageChange(page);
    }
  };

  const getPages = (): number[] => {
    const c = pageCount;
    const p = currentPage || 0;
    const pagesToShow = pageToShow || 5;
    const pages: number[] = [];
    pages.push(p);
    const times = pagesToShow - 1;
    for (let i = 0; i < times; i++) {
      if (pages.length < pagesToShow) {
        if (Math.min.apply(null, pages) > 1) {
          pages.push(Math.min.apply(null, pages) - 1);
        }
      }
      if (pages.length < pagesToShow) {
        if (Math.max.apply(null, pages) < c) {
          pages.push(Math.max.apply(null, pages) + 1);
        }
      }
    }
    pages.sort((a, b) => a - b);
    return pages.filter((page) => page !== pageCount);
  };

  const isExists = (page: number): boolean => {
    return !!getPages().find((item) => item === page);
  };

  return (
    <ShadcnPagination>
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious disabled={currentPage === 0} onClick={() => handlePageChange(currentPage - 1)} />
        </PaginationItem>
        {paginationType === "numeric" && (
          <>
            {!isExists(0) && currentPage !== 0 && (
              <>
                <PaginationItem>
                  <PaginationLink onClick={() => handlePageChange(0)}>1</PaginationLink>
                </PaginationItem>
                <PaginationItem>
                  <PaginationEllipsis />
                </PaginationItem>
              </>
            )}
            {getPages().map((page) => {
              return (
                <PaginationItem key={"pagination-" + page}>
                  <PaginationLink isActive={currentPage === page} onClick={() => handlePageChange(page)}>
                    {page + 1}
                  </PaginationLink>
                </PaginationItem>
              );
            })}
            {!isExists(pageCount) && currentPage !== pageCount - 1 && (
              <>
                <PaginationItem>
                  <PaginationEllipsis />
                </PaginationItem>
                <PaginationItem>
                  <PaginationLink onClick={() => handlePageChange(pageCount)}>{pageCount}</PaginationLink>
                </PaginationItem>
              </>
            )}
          </>
        )}
        <PaginationItem>
          <PaginationNext disabled={currentPage === pageCount - 1} onClick={() => handlePageChange(currentPage + 1)} />
        </PaginationItem>
      </PaginationContent>
    </ShadcnPagination>
  );
};
