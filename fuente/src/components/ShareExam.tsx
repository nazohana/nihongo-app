import { useEffect, useState } from 'react'
import { canShareFiles, examCard, saveFile, shareFile, type ExamShare } from '../lib/shareCard'
import { APP_URL, canShareLink, copyLink, learnIcon, shareLink } from '../lib/shareLink'
import { Sheet } from './Sheet'
import './share-exam.css'

/** Compartir el resultado de un examen: su imagen o solo el enlace de la app. Instagram sale en el menú del dispositivo; donde no lo hay, se guarda la imagen y se copia el enlace. */
export function ShareExam({ result, onClose }: { result: ExamShare; onClose: () => void }) {
  // La imagen se prepara al abrir, para que el menú de compartir salga en el mismo toque (Safari lo exige)
  const [img, setImg] = useState<{ file: File; url: string } | null>(null)
  const [msg, setMsg] = useState('')
  const [first] = useState(result)
  useEffect(() => learnIcon(), [])
  useEffect(() => {
    let url = '', off = false
    examCard(first).then((file) => {
      if (off) return
      url = URL.createObjectURL(file)
      setImg({ file, url })
    }).catch(() => !off && setMsg('No se ha podido crear la imagen.'))
    return () => { off = true; if (url) URL.revokeObjectURL(url) }
  }, [first])

  const saved = 'Imagen guardada.'
  const linkMsg = { copied: 'Enlace copiado.', failed: `No se ha podido copiar. El enlace es ${APP_URL}`, shared: '', cancelled: '' }
  const save = () => { if (img) { saveFile(img.file); setMsg(saved) } }
  const copy = () => void copyLink().then((r) => setMsg(linkMsg[r]))
  const text = result.pass ? (result.practice ? `¡He sacado un ${result.mark} en la práctica del ${result.level} de Nekongo!` : `¡He aprobado el ${result.title} de Nekongo!`) : `Estoy preparando el JLPT ${result.level} con Nekongo. ¿Te apuntas?`
  const files = !!img && canShareFiles(img.file), link = canShareLink()
  return (
    <Sheet title="Comparte tu resultado" onClose={onClose}>
      <div className="share-card">{img && <img src={img.url} alt={`${result.title}: ${result.mark}, ${result.ok} de ${result.total} aciertos`} />}</div>
      <div className="share-btns">
        <button className="btn primary" disabled={!img} onClick={() => (files ? void shareFile(img!.file).then((r) => setMsg(r === 'saved' ? saved : '')) : save())}>{files || !img ? 'Compartir imagen' : 'Guardar imagen'}</button>
        <button className="btn" onClick={() => (link ? void shareLink({ text }).then((r) => setMsg(linkMsg[r])) : copy())}>{link ? 'Compartir enlace' : 'Copiar enlace'}</button>
      </div>
      {(files || link) && (
        <div className="share-links">
          {files && <button className="link" onClick={save}>Guardar imagen</button>}
          {link && <button className="link" onClick={copy}>Copiar enlace</button>}
        </div>
      )}
      <p className="muted share-msg" role="status">{msg}</p>
    </Sheet>
  )
}
