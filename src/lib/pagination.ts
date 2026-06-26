export function paginateItems<T>(items: T[], page: number, rowsPerPage: number): T[] {
  const maxPage = Math.max(0, Math.ceil(items.length / rowsPerPage) - 1);
  const safePage = page > maxPage ? 0 : page;
  const start = safePage * rowsPerPage;
  return items.slice(start, start + rowsPerPage);
}
