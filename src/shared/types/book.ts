export interface Book {
  id: string;
  title: string;
  authors: string[];
  coverUrl: string | null;
  firstPublishYear: number | null;
  subjects: string[];
  description: string;
  availabilityStatus: string;
}

export interface BookDetails extends Book {
  editionCount: number | null;
  pageCountInfo: string | null;
  excerpts: string[];
  lastUpdatedAt: string;
}

export interface OpenLibrarySubjectWorkDto {
  key: string;
  title: string;
  authors?: Array<{ key?: string; name: string }>;
  cover_id?: number | null;
  first_publish_year?: number | null;
  subject?: string[];
  availability?: {
    status?: string;
    available_to_borrow?: boolean;
    available_to_browse?: boolean;
  };
  edition_count?: number;
}

export interface OpenLibrarySubjectResponseDto {
  key: string;
  name: string;
  work_count: number;
  works: OpenLibrarySubjectWorkDto[];
}

export interface OpenLibraryWorkDto {
  key: string;
  title: string;
  description?: string | { type?: string; value?: string };
  subjects?: string[];
  covers?: number[];
  first_publish_date?: string;
  authors?: Array<{
    author?: { key: string };
  }>;
  excerpts?: Array<{
    excerpt?: string;
  }>;
}

export interface OpenLibraryAuthorDto {
  key: string;
  name: string;
}
