/** [text](https://…) inside plain-text answers. */
export const LINK_RE = /\[([^\]\n]+)\]\((https:\/\/[^\s)]+)\)/g;

/** The answer without link markup, for search, JSON-LD and emails. */
export const stripLinks = (text: string) => text.replace(LINK_RE, "$1");
