import { requestJson } from '../../shared/api/httpClient';
import {
  Book,
  BookDetails,
  OpenLibraryAuthorDto,
  OpenLibrarySubjectResponseDto,
  OpenLibraryWorkDto,
} from '../../shared/types/book';
import { mapSubjectWorkDtoToBook, mapWorkDtoToBookDetails } from './mappers';

const OPEN_LIBRARY_BASE_URL = 'https://openlibrary.org';

export const BOOK_SUBJECTS = [
  { key: 'fiction', label: 'Fiction' },
  { key: 'science_fiction', label: 'Sci-Fi' },
  { key: 'mystery', label: 'Mystery' },
  { key: 'history', label: 'History' },
  { key: 'biography', label: 'Biography' },
] as const;

export type BookSubjectKey = (typeof BOOK_SUBJECTS)[number]['key'];

export async function fetchBooksBySubject(
  subject: BookSubjectKey,
  limit = 24,
): Promise<Book[]> {
  const dto = await requestJson<OpenLibrarySubjectResponseDto>(
    `${OPEN_LIBRARY_BASE_URL}/subjects/${encodeURIComponent(subject)}.json?limit=${limit}`,
  );

  const works = Array.isArray(dto.works) ? dto.works : [];
  return works.map(mapSubjectWorkDtoToBook);
}

export async function fetchBookDetailsById(
  bookId: string,
  fallbackBook?: Book,
): Promise<BookDetails> {
  const cleanId = encodeURIComponent(bookId);
  const workDto = await requestJson<OpenLibraryWorkDto>(
    `${OPEN_LIBRARY_BASE_URL}/works/${cleanId}.json`,
  );

  const authorKeys = (workDto.authors ?? [])
    .map(entry => entry.author?.key)
    .filter((key): key is string => Boolean(key))
    .slice(0, 2);

  let resolvedAuthors: string[] = [];
  if (authorKeys.length > 0) {
    const authorResults = await Promise.allSettled(
      authorKeys.map(key =>
        requestJson<OpenLibraryAuthorDto>(`${OPEN_LIBRARY_BASE_URL}${key}.json`),
      ),
    );
    resolvedAuthors = authorResults
      .filter(
        (res): res is PromiseFulfilledResult<OpenLibraryAuthorDto> =>
          res.status === 'fulfilled',
      )
      .map(res => res.value.name?.trim())
      .filter((name): name is string => Boolean(name));
  }

  return mapWorkDtoToBookDetails(workDto, resolvedAuthors, fallbackBook);
}
