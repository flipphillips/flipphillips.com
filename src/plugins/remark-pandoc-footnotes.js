import { visit } from 'unist-util-visit';

/**
 * Remark plugin to support Pandoc / MultiMarkdown inline footnotes:
 *   Some text^[Footnote content with *markdown*, [links](https://example.com), etc.] more text.
 *
 * Converts inline `^[...]` spans into standard GFM `footnoteReference` and
 * `footnoteDefinition` mdast nodes so `remark-rehype` renders and numbers them
 * identically to standard `[^1]` footnotes.
 */
export function remarkPandocFootnotes() {
  return (tree) => {
    const existingIds = new Set();
    visit(tree, (node) => {
      if (
        (node.type === 'footnoteDefinition' || node.type === 'footnoteReference') &&
        node.identifier
      ) {
        existingIds.add(String(node.identifier).toLowerCase());
      }
    });

    let counter = 1;
    const nextId = () => {
      let id;
      do {
        id = `inline-fn-${counter++}`;
      } while (existingIds.has(id));
      existingIds.add(id);
      return id;
    };

    const definitions = [];

    visit(tree, (node) => {
      if (!Array.isArray(node.children) || node.children.length === 0) return;

      // Quick check: only process parents that directly contain a text node with `^[`
      const hasCandidate = node.children.some(
        (child) => child.type === 'text' && child.value.includes('^[')
      );
      if (!hasCandidate) return;

      const result = [];
      let inFootnote = false;
      let depth = 0;
      let fnChildren = [];
      let changed = false;

      const pushText = (target, value) => {
        if (value) target.push({ type: 'text', value });
      };

      const finalizeFootnote = () => {
        const id = nextId();
        result.push({
          type: 'footnoteReference',
          identifier: id,
          label: id,
        });
        definitions.push({
          type: 'footnoteDefinition',
          identifier: id,
          label: id,
          children: [
            {
              type: 'paragraph',
              children: fnChildren,
            },
          ],
        });
        fnChildren = [];
        inFootnote = false;
        depth = 0;
        changed = true;
      };

      for (const child of node.children) {
        if (child.type !== 'text') {
          if (inFootnote) {
            fnChildren.push(child);
          } else {
            result.push(child);
          }
          continue;
        }

        const value = child.value;
        let i = 0;

        while (i < value.length) {
          if (!inFootnote) {
            const start = value.indexOf('^[', i);
            if (start === -1) {
              pushText(result, value.slice(i));
              break;
            }
            pushText(result, value.slice(i, start));
            inFootnote = true;
            depth = 1;
            fnChildren = [];
            i = start + 2;
          } else {
            const segStart = i;
            let closed = false;
            while (i < value.length) {
              const ch = value[i];
              if (ch === '[') {
                depth++;
              } else if (ch === ']') {
                depth--;
                if (depth === 0) {
                  pushText(fnChildren, value.slice(segStart, i));
                  finalizeFootnote();
                  i++;
                  closed = true;
                  break;
                }
              }
              i++;
            }
            if (!closed) {
              pushText(fnChildren, value.slice(segStart));
            }
          }
        }
      }

      // If a `^[` was never closed within this parent, restore it literally
      if (inFootnote) {
        pushText(result, '^[');
        result.push(...fnChildren);
      }

      if (changed) {
        node.children = result;
      }
    });

    if (definitions.length > 0) {
      tree.children.push(...definitions);
    }
  };
}
