export const cn = (...classes: (string | false | null | undefined)[]) => classes.filter(Boolean).join(' ')
export const money = (value: number) => `${new Intl.NumberFormat('en-ET', { maximumFractionDigits: 0 }).format(value)} ETB`
export const formatTime = (value: string) => new Intl.DateTimeFormat('en-ET', { hour: 'numeric', minute: '2-digit' }).format(new Date(value))
export const formatDate = (value: string) => new Intl.DateTimeFormat('en-ET', { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(value))
