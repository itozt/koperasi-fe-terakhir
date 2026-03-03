'use client'
import React from 'react'

type Props = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'auth'
}

export default function Button({ variant = 'primary', className = '', ...rest }: Props) {
  const base = 'w-full px-4 py-3 rounded text-sm font-medium'
  const classes = [] as string[]
  classes.push(base)
  if (variant === 'primary') {
    classes.push('kop-btn-primary')
    classes.push('btn-shadow')
  } else if (variant === 'auth') {
    classes.push('kop-btn-auth')
  } else {
    classes.push('btn-not-editable')
  }
  if (className) classes.push(className)
  return <button {...rest} className={classes.join(' ')} />
}
