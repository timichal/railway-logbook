import { noteParts } from "@/lib/aiEntry";

/** The text of an AI note, its web addresses as links. */
export function AiNoteText({ note }: { note: string }) {
  return (
    <p className="mt-1 whitespace-pre-line break-words text-sm text-gray-600">
      {noteParts(note).map(({ at, text, url }) =>
        url ? (
          <a
            key={at}
            href={url}
            title={url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-600 hover:underline"
          >
            {text}
          </a>
        ) : (
          text
        ),
      )}
    </p>
  );
}

/**
 * The AI's note on a route it entered: read-only, its sources as links. Folded
 * until clicked: it is long, and pushes the fields under it out of view.
 */
export default function AiNote({ note }: { note: string }) {
  return (
    <details>
      <summary className="cursor-pointer text-sm font-medium text-gray-700 hover:text-gray-900">
        AI note
      </summary>
      <AiNoteText note={note} />
    </details>
  );
}
