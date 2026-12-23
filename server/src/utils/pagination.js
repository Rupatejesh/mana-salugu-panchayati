const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 100;

/**
 * Parses safe pagination and allowlisted sort options from req.query.
 */
export function parsePagination(
  query = {},
  allowedSortFields = ['createdAt'],
  defaultSort = '-createdAt'
) {
  const rawPage = Number.parseInt(query.page, 10);
  const rawLimit = Number.parseInt(query.limit, 10);

  const page = Number.isFinite(rawPage) && rawPage >= 1 ? rawPage : 1;
  const limit =
    Number.isFinite(rawLimit) && rawLimit >= 1 ? Math.min(rawLimit, MAX_LIMIT) : DEFAULT_LIMIT;
  const skip = (page - 1) * limit;

  let sort = defaultSort;
  if (typeof query.sort === 'string' && query.sort.trim()) {
    const requested = query.sort.trim();
    const isDesc = requested.startsWith('-');
    const field = isDesc ? requested.slice(1) : requested;
    if (allowedSortFields.includes(field)) {
      sort = isDesc ? `-${field}` : field;
    }
  }

  return { page, limit, skip, sort };
}

/**
 * Builds consistent pagination metadata for list API responses.
 */
export function buildPaginationMeta(page, limit, total) {
  return {
    page,
    limit,
    total,
    totalPages: total === 0 ? 0 : Math.ceil(total / limit),
  };
}
