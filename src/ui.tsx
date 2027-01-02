import { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode, SelectHTMLAttributes } from 'react'
import { cn } from './utils'

export function Button({ className, variant = 'primary', ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'ghost' | 'danger' }) { return <button className={cn('button', `button-${variant}`, className)} {...props} /> }
export function Input({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) { return <input className={cn('input', className)} {...props} /> }
export function Select({ className, ...props }: SelectHTMLAttributes<HTMLSelectElement>) { return <select className={cn('input select', className)} {...props} /> }
export function Card({ children, className }: { children: ReactNode; className?: string }) { return <section className={cn('card', className)}>{children}</section> }
export function Badge({ children, tone = 'neutral' }: { children: ReactNode; tone?: 'neutral' | 'green' | 'amber' | 'red' | 'blue' | 'brown' | 'purple' }) { return <span className={`badge badge-${tone}`}>{children}</span> }
export function Modal({ title, children, onClose }: { title: string; children: ReactNode; onClose: () => void }) { return <div className="modal-backdrop"><div className="modal"><div className="modal-header"><div><p className="eyebrow">HEARTH & BEAN</p><h2>{title}</h2></div><button className="icon-button" onClick={onClose}>×</button></div>{children}</div></div> }
export function EmptyState({ title, copy }: { title: string; copy: string }) { return <div className="empty-state"><div className="empty-icon">⌁</div><h3>{title}</h3><p>{copy}</p></div> }
