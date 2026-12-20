import { avatarGradient, initialsOf } from '../../data/mockData.js'

export default function Avatar({ name, size = 'md', className = '' }) {
  const sizes = {
    sm: 'h-8 w-8 text-[11px]',
    md: 'h-10 w-10 text-sm',
    lg: 'h-14 w-14 text-lg',
  }
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br font-semibold text-white shadow-sm ${avatarGradient(name)} ${sizes[size]} ${className}`}
      title={name}
    >
      {initialsOf(name)}
    </span>
  )
}
