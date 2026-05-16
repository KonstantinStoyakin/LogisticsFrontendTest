import { ReactNode } from 'react'

export interface ChildrenProps {
  children: ReactNode
}

export interface ClassNameProps {
  className?: string
}

export interface StatusBadgeProps {
  status: string
  type?: 'success' | 'warning' | 'error' | 'info'
  children?: ReactNode
}

export interface CardProps extends ClassNameProps {
  title?: string
  children: ReactNode
  action?: ReactNode
}
