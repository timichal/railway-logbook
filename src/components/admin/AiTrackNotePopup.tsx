"use client";

import { AiNoteText } from "@/components/admin/AiNote";
import IconButton from "@/components/ui/IconButton";

/** The AI's note on track it gave no route (`UsageAI`), with its sources: read-only. */
export default function AiTrackNotePopup({ text, onClose }: { text: string; onClose: () => void }) {
  return (
    <div className="w-72 bg-surface">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-gray-800">AI note</h3>
        <IconButton icon="close" label="Close" onClick={onClose} size="sm" />
      </div>
      <div className="max-h-52 overflow-y-auto">
        <AiNoteText note={text} />
      </div>
    </div>
  );
}
