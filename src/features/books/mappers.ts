import {
  Book,
  BookDetails,
  OpenLibrarySubjectWorkDto,
  OpenLibraryWorkDto,
} from '../../shared/types/book';

export function normalizeBookId(rawKey: string): string {
  const trimmed = rawKey.trim();
  const segments = trimmed.split('/').filter(Boolean);
  return segments[segments.length - 1] ?? trimmed;
}

export function buildCoverUrl(
  coverId: number | null | undefined,
  size: 'M' | 'L' = 'M',
): string | null {
  if (typeof coverId !== 'number' || coverId <= 0) {
    return null;
  }
  return `https://covers.openlibrary.org/b/id/${coverId}-${size}.jpg`;
}

export function mapAvailabilityStatus(status?: string): string {
  switch (status) {
    case 'borrow_available':
      return 'Available to Borrow';
    case 'open':
      return 'Open Access';
    case 'printdisabled':
      return 'Print Disabled';
    case 'error':
      return 'Catalog Entry';
    default:
      return 'Open Library';
  }
}

export function extractDescriptionText(
  description?: string | { type?: string; value?: string },
): string {
  if (!description) {
    return '';
  }
  const raw =
    typeof description === 'string' ? description : (description.value ?? '');
  return raw.replace(/\r\n/g, '\n').trim();
}

export function mapSubjectWorkDtoToBook(dto: OpenLibrarySubjectWorkDto): Book {
  const authors = (dto.authors ?? [])
    .map(author => author.name?.trim())
    .filter((name): name is string => Boolean(name));

  const subjects = (dto.subject ?? []).slice(0, 4);
  const yearLabel = dto.first_publish_year
    ? `First published ${dto.first_publish_year}`
    : 'Classic & popular reading';
  const subjectSummary =
    subjects.length > 0 ? subjects.slice(0, 2).join(' • ') : 'General reading';

  return {
    id: normalizeBookId(dto.key),
    title: dto.title?.trim() || 'Untitled Book',
    authors: authors.length > 0 ? authors : ['Unknown Author'],
    coverUrl: buildCoverUrl(dto.cover_id, 'M'),
    firstPublishYear: dto.first_publish_year ?? null,
    subjects,
    description: `${yearLabel} • ${subjectSummary}`,
    availabilityStatus: mapAvailabilityStatus(dto.availability?.status),
  };
}

export function mapWorkDtoToBookDetails(
  dto: OpenLibraryWorkDto,
  resolvedAuthors: string[],
  fallbackBook?: Book,
): BookDetails {
  const id = normalizeBookId(dto.key);
  const firstCoverId =
    Array.isArray(dto.covers) && dto.covers.length > 0 ? dto.covers[0] : null;
  const coverUrl =
    buildCoverUrl(firstCoverId, 'L') ?? fallbackBook?.coverUrl ?? null;

  const descriptionText =
    extractDescriptionText(dto.description) ||
    fallbackBook?.description ||
    'No detailed synopsis is available for this title in Open Library.';

  const subjects = (dto.subjects ?? fallbackBook?.subjects ?? []).slice(0, 8);
  const authors =
    resolvedAuthors.length > 0
      ? resolvedAuthors
      : (fallbackBook?.authors ?? ['Unknown Author']);

  const parsedYear = dto.first_publish_date
    ? Number.parseInt(dto.first_publish_date.match(/\d{4}/)?.[0] ?? '', 10)
    : Number.NaN;
  const firstPublishYear = Number.isFinite(parsedYear)
    ? parsedYear
    : (fallbackBook?.firstPublishYear ?? null);

  const excerpts = (dto.excerpts ?? [])
    .map(item => item.excerpt?.trim())
    .filter((text): text is string => Boolean(text))
    .slice(0, 2);

  return {
    id,
    title: dto.title?.trim() || fallbackBook?.title || 'Untitled Book',
    authors,
    coverUrl,
    firstPublishYear,
    subjects,
    description: descriptionText,
    availabilityStatus: fallbackBook?.availabilityStatus ?? 'Open Library',
    editionCount: null,
    pageCountInfo: dto.first_publish_date
      ? `First published: ${dto.first_publish_date}`
      : null,
    excerpts,
    lastUpdatedAt: new Date().toISOString(),
  };
}

export function buildFallbackBookDetails(book: Book): BookDetails {
  return {
    ...book,
    editionCount: null,
    pageCountInfo: book.firstPublishYear
      ? `First published: ${book.firstPublishYear}`
      : null,
    excerpts: [],
    lastUpdatedAt: new Date().toISOString(),
  };
}
