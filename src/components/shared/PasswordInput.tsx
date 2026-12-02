'use client'

import { useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'

interface PasswordInputProps {
  id: string
  name: string
  value?: string
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void
  placeholder?: string
  autoComplete?: string
  required?: boolean
  minLength?: number
  showPassword?: boolean
  onToggleShow?: () => void
  ariaInvalid?: boolean
  ariaDescribedBy?: string
  className?: string
}

export function PasswordInput({
  id,
  name,
  value,
  onChange,
  placeholder,
  autoComplete,
  required,
  minLength,
  showPassword,
  onToggleShow,
  ariaInvalid,
  ariaDescribedBy,
  className,
}: PasswordInputProps) {
  const [internalVisible, setInternalVisible] = useState(false)
  const isControlled = showPassword !== undefined
  const visible = isControlled ? showPassword : internalVisible

  const handleToggle = () => {
    if (onToggleShow) {
      onToggleShow()
    } else {
      setInternalVisible((prev) => !prev)
    }
  }

  return (
    <div className="relative">
      <Input
        id={id}
        name={name}
        type={visible ? 'text' : 'password'}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        autoComplete={autoComplete}
        required={required}
        minLength={minLength}
        aria-invalid={ariaInvalid}
        aria-describedby={ariaDescribedBy}
        className={cn(
          'h-12 rounded-xl border-zinc-500 bg-zinc-950 text-sm text-white placeholder:text-zinc-400 pr-12 focus-visible:ring-2 focus-visible:ring-emerald-400',
          ariaInvalid && 'border-red-500',
          className
        )}
      />
      <button
        type="button"
        onClick={handleToggle}
        aria-label={visible ? 'Hide characters' : 'Show characters'}
        aria-pressed={visible}
        className="w-11 h-11 inline-flex items-center justify-center rounded-lg absolute right-1 top-1/2 -translate-y-1/2 text-zinc-300 hover:text-white hover:bg-zinc-800 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
      >
        {visible ? (
          <EyeOff className="h-4 w-4" aria-hidden="true" />
        ) : (
          <Eye className="h-4 w-4" aria-hidden="true" />
        )}
      </button>
    </div>
  )
}
