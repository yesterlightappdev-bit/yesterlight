/** Cuts a drawing into its outermost shapes, back to front. Gradients and clips are kept apart, since any shape may use them. */
export function shapes(art: string): { defs: string; list: string[] } {
  let defs = '';
  const list: string[] = [];
  let open = 0;
  let from = 0;
  let name = '';
  for (const tag of art.matchAll(/<(\/?)([a-zA-Z]+)(?:[^>"]|"[^"]*")*?(\/?)>/g)) {
    if (tag[1]) open--;
    else {
      if (open === 0) [from, name] = [tag.index, tag[2]];
      if (!tag[3]) open++;
    }
    if (open > 0) continue;
    const text = art.slice(from, tag.index + tag[0].length);
    if (name === 'defs' || name === 'clipPath') defs += text;
    else list.push(text);
  }
  return { defs, list };
}
