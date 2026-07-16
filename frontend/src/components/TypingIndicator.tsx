export function TypingIndicator() {
  return (
    <div className="flex items-center gap-1 px-2 py-1" aria-label="Assistant is typing">
      {[0, 1, 2].map((item) => (
        <span
          key={item}
          className="h-2 w-2 animate-blink rounded-full bg-clinic-teal"
          style={{ animationDelay: `${item * 120}ms` }}
        />
      ))}
    </div>
  );
}
