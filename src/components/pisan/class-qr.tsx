// QR code d'une classe, à projeter : l'élève le scanne et arrive sur PiSan avec le code déjà saisi.
import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { QrCode } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { classJoinUrl, displayClassCode } from '@/lib/classroom';
import type { Lang } from '@/lib/i18n';
import { say } from '@/lib/pisan';

export function ClassQrButton({ lang, code, className }: { lang: Lang; code: string; className: string }) {
  const [open, setOpen] = useState(false);
  const [src, setSrc] = useState('');
  const [url, setUrl] = useState('');
  useEffect(() => {
    if (!open) return;
    let off = false;
    const link = classJoinUrl(window.location.origin, code);
    setUrl(link);
    void QRCode.toDataURL(link, { margin: 1, width: 640, errorCorrectionLevel: 'M', color: { dark: '#17233a', light: '#ffffff' } })
      .then(data => { if (!off) setSrc(data); }).catch(() => { if (!off) setSrc(''); });
    return () => { off = true; };
  }, [open, code]);
  return <>
    <Button variant="soft" onClick={() => setOpen(true)}><QrCode />{say(lang, 'QR code', 'QR code', 'رمز QR', 'Código QR')}</Button>
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-w-xl text-center">
        <DialogTitle>{say(lang, 'Rejoindre la classe', 'Join the class', 'الانضمام إلى القسم', 'Unirse a la clase')} · {className}</DialogTitle>
        <DialogDescription>{say(lang, 'Les élèves scannent ce code avec l’appareil photo de leur téléphone : PiSan s’ouvre avec le code de la classe déjà rempli.', 'Pupils scan this code with their phone camera: PiSan opens with the class code already filled in.', 'يمسح التلاميذ هذا الرمز بكاميرا الهاتف فيُفتح PiSan مع رمز القسم.', 'Los alumnos escanean este código con la cámara: PiSan se abre con el código de la clase ya puesto.')}</DialogDescription>
        {src ? <img src={src} alt={say(lang, `QR code pour rejoindre la classe ${className}`, `QR code to join ${className}`, `رمز QR للانضمام إلى ${className}`, `Código QR para unirse a ${className}`)} className="class-qr" /> : <div className="class-qr animate-pulse bg-muted" aria-hidden />}
        <p className="font-display text-4xl tracking-widest" dir="ltr">{displayClassCode(code)}</p>
        <p className="break-all text-xs text-muted-foreground" dir="ltr">{url}</p>
      </DialogContent>
    </Dialog>
  </>;
}
