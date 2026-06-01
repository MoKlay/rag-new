export interface ParsedNode {
  id: string;

  text: string;

  metadata: {
    fileName: string;

    section?: string;

    chapter?: string;

    article?: string;

    point?: string;

    header?: string;

    canonicalArticleId?: string;
  };
}

export interface CustomsDocument {
  fileName: string;
  content: string;
}