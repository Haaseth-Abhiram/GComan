/** Pop-up that shows an uploaded document (PDF or image) without downloading it. */
import { Suspense, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Download, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { lazyRetry } from '@/lib/lazyRetry';
import { isImageDocument, previewLink, type EmployeeDocument } from '@/portal/lib/profile';

// Lazy: the PDF reader is large and only needed once someone opens a PDF.
const PdfPreview = lazyRetry(() => import('@/components/admin/ResumePdfPreview').then((m) => ({ default: m.ResumePdfPreview })));

const Spinner = () => (
  <div className="flex flex-1 items-center justify-center" role="status">
    <Loader2 className="h-6 w-6 animate-spin text-primary" aria-label="Loading preview" />
  </div>
);

const Message = ({ children }: { children: string }) => (
  <p role="alert" className="m-auto p-4 text-center text-sm text-destructive">{children}</p>
);

const PreviewBody = ({ doc }: { doc: EmployeeDocument }) => {
  const [broken, setBroken] = useState(false);
  // A fresh link each time the pop-up opens; not refetched while it stays open.
  const { data: url, error } = useQuery({
    queryKey: ['document-preview', doc.id],
    queryFn: () => previewLink(doc),
    gcTime: 0, staleTime: Infinity, refetchOnWindowFocus: false, refetchOnReconnect: false,
  });
  if (error) return <Message>{(error as Error).message}</Message>;
  if (!url) return <Spinner />;
  if (!isImageDocument(doc)) {
    return (
      <Suspense fallback={<Spinner />}>
        <PdfPreview url={url} errorText="This file could not be previewed. Use Download to open it." />
      </Suspense>
    );
  }
  if (broken) return <Message>This image could not be previewed. Use Download to open it.</Message>;
  return <img src={url} alt={doc.title} onError={() => setBroken(true)} className="m-auto max-h-full max-w-full object-contain p-3" />;
};

export const DocumentPreview = ({ doc, onClose, onDownload }: {
  doc: EmployeeDocument | null; onClose: () => void; onDownload: (doc: EmployeeDocument) => void;
}) => (
  <Dialog open={!!doc} onOpenChange={(o) => !o && onClose()}>
    {doc && (
      <DialogContent className="flex max-h-[92vh] max-w-4xl flex-col">
        <DialogHeader>
          <DialogTitle className="break-words pr-6">{doc.title}</DialogTitle>
          <DialogDescription className="break-all">{doc.file_name}</DialogDescription>
        </DialogHeader>
        <div className="flex h-[65vh] min-h-0 flex-col overflow-hidden rounded-md border bg-muted/30">
          <PreviewBody key={doc.id} doc={doc} />
        </div>
        <DialogFooter className="gap-2 sm:gap-0">
          <Button variant="outline" onClick={onClose}>Close</Button>
          <Button onClick={() => onDownload(doc)}><Download className="mr-1 h-4 w-4" />Download</Button>
        </DialogFooter>
      </DialogContent>
    )}
  </Dialog>
);
