import { useEffect, useRef, type ReactNode } from 'react';
export function DialogFrame({children,label,onClose}:{children:ReactNode;label:string;onClose:()=>void}) {
 const ref=useRef<HTMLDialogElement>(null);
 useEffect(()=>{const dialog=ref.current;if(dialog&&!dialog.open)dialog.showModal();return ()=>{if(dialog?.open)dialog.close();};},[]);
 return <dialog className="parent-gate" ref={ref} aria-labelledby={label} onCancel={e=>{e.preventDefault();onClose();}}>{children}</dialog>;
}