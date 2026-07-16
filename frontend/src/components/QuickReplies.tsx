interface QuickRepliesProps {
  questions: string[];
  disabled: boolean;
  onSelect: (question: string) => void;
}

export function QuickReplies({ questions, disabled, onSelect }: QuickRepliesProps) {
  return (
    <div className="flex gap-2 overflow-x-auto border-t border-slate-200 px-4 py-3 dark:border-slate-700">
      {questions.map((question) => (
        <button
          key={question}
          type="button"
          disabled={disabled}
          onClick={() => onSelect(question)}
          className="shrink-0 rounded-full border border-teal-200 bg-teal-50 px-3 py-1.5 text-xs font-medium text-clinic-teal transition hover:bg-teal-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-teal-800 dark:bg-slate-800 dark:text-teal-200"
        >
          {question}
        </button>
      ))}
    </div>
  );
}
