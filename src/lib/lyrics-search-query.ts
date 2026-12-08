export function parseLyricsSearchQuery(query: string) {
  const separatorIndex = query.indexOf('@');
  const hasSeparator = separatorIndex !== -1;

  return {
    title: hasSeparator ? query.slice(0, separatorIndex).trim() : query.trim(),
    author: hasSeparator ? query.slice(separatorIndex + 1).trim() : query.trim(),
    hasSeparator,
  };
}