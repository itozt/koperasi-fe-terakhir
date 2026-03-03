/**
 * Shared SVG wrapper used by all icon components.
 * Provides consistent defaults — callers can override via props.
 */
import React from 'react'

export type IconProps = React.SVGAttributes<SVGSVGElement>

export function Svg({ children, ...props }: IconProps & { children: React.ReactNode }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      {children}
    </svg>
  )
}
