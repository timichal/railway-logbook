import { noteParts } from "@/lib/aiEntry";

/** The AI's note on a route it entered: read-only, its sources as links. */
export default function AiNote({ note }: { note: string }) {
  return (
    <div>
      <h5 className="text-sm font-medium text-gray-700 mb-1">AI note</h5>
      <p className="whitespace-pre-line break-words text-sm text-gray-600">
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
    </div>
  );
}
