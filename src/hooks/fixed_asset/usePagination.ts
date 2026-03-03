import { useCallback, useState } from 'react';

export const usePagination = (initialPage = 1, initialPerPage = 10) => {
  const [page, setPage] = useState(initialPage);
  const [perPage, setPerPage] = useState(initialPerPage);
  const [search, setSearch] = useState('');

  const handlePageChange = useCallback((newPage: number) => {
    setPage(newPage);
  }, []);

  const handlePerPageChange = useCallback((newPerPage: number) => {
    setPerPage(newPerPage);
    setPage(1);
  }, []);

  const handleSearchChange = useCallback((newSearch: string) => {
    setSearch(newSearch);
    setPage(1);
  }, []);

  return {
    page,
    perPage,
    search,
    setPage: handlePageChange,
    setPerPage: handlePerPageChange,
    setSearch: handleSearchChange,
  };
};
