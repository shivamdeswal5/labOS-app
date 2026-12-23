interface MessageBubbleProps {
  text: string;
}

/** Shows a message as WhatsApp will: text between *stars* is bold. */
export function MessageBubble({ text }: MessageBubbleProps) {
  return (
    <div className="rounded-lg bg-[#efeae2] dark:bg-zinc-950 border border-border p-3">
      <p className="max-w-[90%] rounded-lg rounded-tl-none bg-[#d9fdd3] dark:bg-[#005c4b] p-3 text-xs leading-relaxed text-zinc-900 dark:text-zinc-100 whitespace-pre-wrap break-words">
        {text.split('*').map((part, index) => (index % 2 === 1 ? <strong key={index}>{part}</strong> : part))}
      </p>
    </div>
  );
}
