// WorknoteBlocknote.tsx
import '@blocknote/core/style.css';
import { BlockNoteView } from '@blocknote/mantine';
import '@blocknote/mantine/style.css';
import { useCreateBlockNote } from '@blocknote/react';

import { useEffect } from 'react';

interface WorknoteBlocknoteProps {
  initialContent: string; // markdown string
  onChange: (content: string) => void; // return markdown string to parent
  theme?: 'light' | 'dark'; // optional theme prop
}

const WorknoteBlocknote = ({
  initialContent,
  onChange,
  theme = 'light',
}: WorknoteBlocknoteProps) => {
  const editor = useCreateBlockNote();

  // ✅ Load initial content safely
  useEffect(() => {
    let isMounted = true;

    async function loadContent() {
      try {
        const blocks = await editor.tryParseMarkdownToBlocks(
          initialContent || '',
        );
        if (isMounted) {
          editor.replaceBlocks(editor.document, blocks);
        }
      } catch {
        if (isMounted) {
          editor.replaceBlocks(editor.document, []);
        }
      }
    }

    loadContent();

    return () => {
      isMounted = false;
    };
  }, [editor, initialContent]);

  // ✅ Listen for changes and convert to Markdown
  const handleChange = async () => {
    const markdown = await editor.blocksToMarkdownLossy(editor.document);
    onChange(markdown);
  };

  return (
    <BlockNoteView
      editor={editor}
      onChange={handleChange}
      theme={theme}
      className="h-full w-full"
    />
  );
};

export default WorknoteBlocknote;
