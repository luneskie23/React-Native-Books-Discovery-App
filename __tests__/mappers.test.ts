import {
  buildCoverUrl,
  mapAvailabilityStatus,
  mapSubjectWorkDtoToBook,
  mapWorkDtoToBookDetails,
  normalizeBookId,
} from '../src/features/books/mappers';

describe('Open Library DTO mappers', () => {
  it('normalizes Open Library work keys to bare IDs', () => {
    expect(normalizeBookId('/works/OL45804W')).toBe('OL45804W');
    expect(normalizeBookId('OL45804W')).toBe('OL45804W');
  });

  it('maps subject work DTO to Book domain model with cover URL and status', () => {
    const book = mapSubjectWorkDtoToBook({
      key: '/works/OL82563W',
      title: 'The Great Gatsby',
      authors: [{ name: 'F. Scott Fitzgerald' }],
      cover_id: 7222246,
      first_publish_year: 1925,
      subject: ['Fiction', 'Classics', 'Jazz Age'],
      availability: { status: 'borrow_available' },
    });

    expect(book.id).toBe('OL82563W');
    expect(book.title).toBe('The Great Gatsby');
    expect(book.authors).toEqual(['F. Scott Fitzgerald']);
    expect(book.coverUrl).toBe(
      'https://covers.openlibrary.org/b/id/7222246-M.jpg',
    );
    expect(book.availabilityStatus).toBe('Available to Borrow');
    expect(book.firstPublishYear).toBe(1925);
  });

  it('handles missing covers and object-style work descriptions', () => {
    expect(buildCoverUrl(null, 'L')).toBeNull();
    expect(mapAvailabilityStatus('open')).toBe('Open Access');

    const details = mapWorkDtoToBookDetails(
      {
        key: '/works/OL123W',
        title: 'Sample Work',
        description: { type: '/type/text', value: 'A rich literary tale.' },
        first_publish_date: '1984',
        subjects: ['Dystopia'],
      },
      [],
    );

    expect(details.id).toBe('OL123W');
    expect(details.authors).toEqual(['Unknown Author']);
    expect(details.description).toBe('A rich literary tale.');
    expect(details.firstPublishYear).toBe(1984);
  });
});
