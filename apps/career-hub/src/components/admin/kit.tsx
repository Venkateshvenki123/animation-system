import { AnimatePresence, motion } from 'framer-motion';
import { FileUp, ImagePlus, Loader2, Upload, X } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { toast } from 'sonner';
import { useUpload } from 'zitejs/upload';
import { format, parseISO } from 'date-fns';
import { DatePicker } from '@project/components/ui/date-picker';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@project/components/ui/sheet';
import { cn } from '@project/components/lib/utils';

export const inputCls = 'h-10 w-full rounded-xl border border-border bg-[#0A0A0C] px-3 text-sm text-foreground outline-none transition-shadow placeholder:text-muted-foreground/60 focus:border-primary/60 focus:shadow-[0_0_0_3px_hsl(var(--primary)/0.15)]';
export const areaCls = cn(inputCls, 'h-auto min-h-[96px] py-2.5 leading-relaxed');

export function Field({ label, error, hint, children, className }: { label: string; error?: string; hint?: string; children: ReactNode; className?: string }) {
  return (
    <label className={cn('block space-y-1.5', className)}>
      <span className="mono-label text-[10px]">{label}</span>
      {children}
      <AnimatePresence>{error && <motion.span initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="block text-xs text-red-300">{error}</motion.span>}</AnimatePresence>
      {hint && !error && <span className="block text-xs text-muted-foreground">{hint}</span>}
    </label>
  );
}

export function Segmented<T extends string>({ options, value, onChange, id }: { options: readonly T[]; value: T; onChange: (v: T) => void; id: string }) {
  return (
    <div className="inline-flex rounded-full border border-border bg-[#0A0A0C] p-1">
      {options.map(o => (
        <button type="button" key={o} onClick={() => onChange(o)} className={cn('relative rounded-full px-4 py-1.5 text-sm font-medium transition-colors', value === o ? 'text-primary-foreground' : 'text-muted-foreground hover:text-foreground')}>
          {value === o && <motion.span layoutId={id} className="absolute inset-0 rounded-full bg-primary" transition={{ type: 'spring', stiffness: 420, damping: 34 }} />}
          <span className="relative">{o}</span>
        </button>
      ))}
    </div>
  );
}

export function ChipInput({ value, onChange, placeholder }: { value: string[]; onChange: (v: string[]) => void; placeholder?: string }) {
  const [draft, setDraft] = useState('');
  const add = () => { const t = draft.trim().replace(/,$/, ''); if (t && !value.includes(t)) onChange([...value, t]); setDraft(''); };
  return (
    <div className={cn(inputCls, 'flex h-auto min-h-10 flex-wrap items-center gap-1.5 py-1.5')}>
      <AnimatePresence initial={false}>
        {value.map(t => (
          <motion.span key={t} layout initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.8 }} className="flex items-center gap-1 rounded-full border border-primary/30 bg-primary/10 px-2 py-0.5 text-xs text-primary">
            {t}<button type="button" onClick={() => onChange(value.filter(x => x !== t))} aria-label={`Remove ${t}`}><X className="h-3 w-3" /></button>
          </motion.span>
        ))}
      </AnimatePresence>
      <input value={draft} onChange={e => setDraft(e.target.value)} onBlur={add} placeholder={value.length ? '' : placeholder}
        onKeyDown={e => { if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); add(); } else if (e.key === 'Backspace' && !draft && value.length) onChange(value.slice(0, -1)); }}
        className="min-w-[120px] flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground/60" />
    </div>
  );
}

function useDropUpload(onDone: (url: string, file: File) => void) {
  const { upload, isUploading } = useUpload();
  const [over, setOver] = useState(false);
  const handle = async (file?: File) => {
    if (!file) return;
    try { const { url } = await upload(file); onDone(url, file); } catch { toast.error('Upload failed — please try again'); }
  };
  const bind = {
    onDragOver: (e: React.DragEvent) => { e.preventDefault(); setOver(true); },
    onDragLeave: () => setOver(false),
    onDrop: (e: React.DragEvent) => { e.preventDefault(); setOver(false); void handle(e.dataTransfer.files[0]); },
  };
  return { isUploading, over, bind, handle };
}

export function ImageDrop({ value, onChange, label = 'Drop an image or browse', square }: { value: string; onChange: (url: string) => void; label?: string; square?: boolean }) {
  const { isUploading, over, bind, handle } = useDropUpload(url => onChange(url));
  return (
    <div {...bind} className={cn('group relative overflow-hidden rounded-xl border border-dashed border-border bg-[#0A0A0C] transition-colors', over && 'border-primary bg-primary/5', square ? 'h-24 w-24' : 'aspect-[16/9] w-full')}>
      {value ? <img src={value} alt="" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110" /> : (
        <div className="grid h-full place-items-center p-2 text-center text-xs text-muted-foreground">
          <span className="flex flex-col items-center gap-1.5">{isUploading ? <Loader2 className="h-5 w-5 animate-spin text-primary" /> : <ImagePlus className="h-5 w-5" />}{!square && label}</span>
        </div>
      )}
      <input type="file" accept="image/*" disabled={isUploading} onChange={e => void handle(e.target.files?.[0])} className="absolute inset-0 cursor-pointer opacity-0" aria-label={label} />
      {value && <button type="button" onClick={() => onChange('')} className="absolute right-1.5 top-1.5 z-10 rounded-full bg-black/70 p-1 text-white" aria-label="Remove image"><X className="h-3 w-3" /></button>}
    </div>
  );
}

const prettySize = (b: number) => (b > 1048576 ? `${(b / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`);

export function FileDrop({ value, onChange }: { value: string; onChange: (url: string, size?: string) => void }) {
  const { isUploading, over, bind, handle } = useDropUpload((url, f) => onChange(url, prettySize(f.size)));
  return (
    <div {...bind} className={cn('relative flex items-center gap-3 rounded-xl border border-dashed border-border bg-[#0A0A0C] p-4 transition-colors', over && 'border-primary bg-primary/5')}>
      {isUploading ? <Loader2 className="h-5 w-5 animate-spin text-primary" /> : value ? <FileUp className="h-5 w-5 text-primary" /> : <Upload className="h-5 w-5 text-muted-foreground" />}
      <span className="min-w-0 flex-1 truncate text-sm text-muted-foreground">{value ? value.split('/').pop() : 'Drop a PDF, DOCX, XLSX or ZIP — or browse'}</span>
      <input type="file" accept=".pdf,.doc,.docx,.xls,.xlsx,.zip" disabled={isUploading} onChange={e => void handle(e.target.files?.[0])} className="absolute inset-0 cursor-pointer opacity-0" aria-label="Upload file" />
    </div>
  );
}

export function DateField({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return <DatePicker className="w-full rounded-xl border-border bg-[#0A0A0C]" value={value ? parseISO(value) : undefined} onChange={d => onChange(d ? format(d, 'yyyy-MM-dd') : '')} />;
}

export function Drawer({ open, onOpenChange, title, description, children }: { open: boolean; onOpenChange: (o: boolean) => void; title: string; description?: string; children: ReactNode }) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="flex w-full flex-col gap-0 border-l border-border bg-[#0B0B0E]/95 p-0 backdrop-blur-xl sm:max-w-2xl">
        <SheetHeader className="border-b border-border px-6 py-5 text-left"><SheetTitle>{title}</SheetTitle>{description && <SheetDescription>{description}</SheetDescription>}</SheetHeader>
        {children}
      </SheetContent>
    </Sheet>
  );
}

export function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button type="button" onClick={() => onChange(!checked)} className="flex items-center gap-3 text-sm">
      <span className={cn('relative h-5 w-9 rounded-full transition-colors', checked ? 'bg-primary' : 'bg-muted')}>
        <motion.span layout transition={{ type: 'spring', stiffness: 500, damping: 30 }} className={cn('absolute top-0.5 h-4 w-4 rounded-full bg-background', checked ? 'right-0.5' : 'left-0.5')} />
      </span>
      {label}
    </button>
  );
}
