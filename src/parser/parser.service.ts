import { Injectable } from '@nestjs/common';
import { CustomsDocument, ParsedNode } from './parser.interface';
import { CUSTOMS_LAWS_MAP } from './parser.constant';

@Injectable()
export class ParserService {
  private readonly MAX_CHUNK_SIZE = 2000;

  getLawAttributes(fileName: string) {
    return (
      CUSTOMS_LAWS_MAP[fileName] || {
        title: null,
        number: null,
        adoptionDate: null,
      }
    );
  }

  normalizeArticleNumber(text: string): string | null {
    const match = text.match(/Статья\s+(\d+(\.\d+)?)/i);

    if (!match) {
      return null;
    }

    return match[1];
  }

  parseDocument(doc: CustomsDocument): ParsedNode[] {
    const nodes: ParsedNode[] = [];

    const headers = [
      {
        type: 'section',
        regex: /^\s*(Раздел)\s+([\dIVXLC]+)/gim,
      },
      {
        type: 'chapter',
        regex: /^\s*(Глава)\s+([\dIVXLC]+)/gim,
      },
      {
        type: 'article',
        regex: /^\s*(Статья)\s+(\d+(?:\.\d+)?)/gim,
      },
      {
        type: 'point',
        regex: /^\s*(\d+(?:\.\d+)*)\./gim,
      },
    ];

    const matches: any[] = [];

    for (const header of headers) {
      let match;

      while ((match = header.regex.exec(doc.content)) !== null) {
        matches.push({
          type: header.type,
          start: match.index,
          end: header.regex.lastIndex,
          headerText: match[0],
        });
      }
    }

    matches.sort((a, b) => a.start - b.start);

    let startPosition = 0;

    let metadata = {
      fileName: doc.fileName,
      header: 'Начало документа',
    };

    let index = 0;

    for (const current of matches) {
      const textChunk = doc.content
        .substring(startPosition, current.start)
        .trim();

      if (textChunk.length > 0) {
        nodes.push({
          id: `${doc.fileName}_${index}`,
          text: textChunk,
          metadata: { ...metadata },
        });

        index++;
      }

      metadata = {
        ...metadata,
        header: current.headerText,
      };

      if (current.type === 'article') {
        const articleNumber = this.normalizeArticleNumber(current.headerText);

        metadata['article'] = current.headerText;

        metadata['canonicalArticleId'] =
          `${doc.fileName.replace('.pdf', '')}_art_${articleNumber}`;
      }

      startPosition = current.end;
    }

    const tail = doc.content.substring(startPosition).trim();

    if (tail) {
      nodes.push({
        id: `${doc.fileName}_${index}`,
        text: tail,
        metadata,
      });
    }

    return nodes;
  }
}
