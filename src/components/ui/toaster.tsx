import { useToastListener } from '@/hooks/use-toast';

export function Toaster() {
  const toasts = useToastListener();
  
  if (toasts.length === 0) return null;
  
  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`px-4 py-3 rounded-lg shadow-lg border max-w-sm animate-in slide-in-from-bottom-2 ${
            t.variant === 'destructive'
              ? 'bg-[#C44D3E] text-white border-[#B33A2E]'
              : 'bg-white text-[#2D2D2D] border-[#C5C0B4]'
          }`}
        >
          <div className="font-medium text-sm">{t.title}</div>
          {t.description && (
            <div className={`text-xs mt-1 ${t.variant === 'destructive' ? 'text-white/80' : 'text-[#6B6860]'}`}>
              {t.description}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
