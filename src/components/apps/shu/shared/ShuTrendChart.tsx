'use client'

import React, { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { ShuTrendPoint } from './shuDummy'
import { formatCurrencyIDR } from './shuHelpers'

type Props = {
  title: string
  points: ShuTrendPoint[]
  legend?: {
    brutoLabel: string
    netoLabel: string
  }
}

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n))
}

export default function ShuTrendChart({ title, points, legend }: Props) {
  const { i18n } = useTranslation()
  const lang = i18n.language
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null)

  const { maxY, minYear, maxYear } = useMemo(() => {
    const max = Math.max(...points.map((p) => Math.max(p.bruto, p.neto)), 0)
    const years = points.map((p) => p.year)
    return {
      maxY: max || 1,
      minYear: Math.min(...years),
      maxYear: Math.max(...years),
    }
  }, [points])

  const width = 720
  const height = 260
  const padL = 56
  const padR = 18
  const padT = 22
  const padB = 44

  const innerW = width - padL - padR
  const innerH = height - padT - padB

  const xForIndex = (idx: number) => {
    if (points.length <= 1) return padL + innerW / 2
    const barPad = innerW * 0.08
    const usable = innerW - barPad * 2
    return padL + barPad + (idx / (points.length - 1)) * usable
  }

  const yForValue = (v: number) => {
    const ratio = v / maxY
    return padT + (1 - clamp(ratio, 0, 1)) * innerH
  }

  const barW = points.length ? Math.min(44, Math.max(14, Math.floor(innerW / points.length) - 40)) : 20

  const linePath = useMemo(() => {
    if (!points.length) return ''

    const xAt = (idx: number) => {
      if (points.length <= 1) return padL + innerW / 2
      const barPad = innerW * 0.08
      const usable = innerW - barPad * 2
      return padL + barPad + (idx / (points.length - 1)) * usable
    }

    const yAt = (v: number) => {
      const ratio = v / maxY
      return padT + (1 - clamp(ratio, 0, 1)) * innerH
    }

    return points
      .map((p, idx) => {
        const x = xAt(idx)
        const y = yAt(p.neto)
        return `${idx === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`
      })
      .join(' ')
  }, [points, maxY, innerW, innerH])

  return (
    <div className="bg-panel border border-stroke rounded-xl shadow-sm">
      <div className="p-4 pb-0">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="text-lg font-semibold tracking-tight text-font-teks-tebal">{title}</div>
          <div className="text-xs text-font-teks-tipis">
            <span className="inline-flex items-center gap-3">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full" style={{ backgroundColor: 'var(--subjudul-laporan-orange)' }} />
                {legend?.brutoLabel ?? 'SHU Bruto'}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full" style={{ backgroundColor: 'var(--subjudul-laporan-blue)' }} />
                {legend?.netoLabel ?? 'SHU Neto'}
              </span>
            </span>
          </div>
        </div>
      </div>

      <div className="p-4 pt-0">
        <div className="min-h-[260px] w-full overflow-x-auto">
          <svg viewBox={`0 0 ${width} ${height}`} className="w-full min-w-[620px]">
            {/* grid */}
            {[0.25, 0.5, 0.75].map((t) => {
              const y = padT + innerH * t
              return (
                <line
                  key={t}
                  x1={padL}
                  x2={width - padR}
                  y1={y}
                  y2={y}
                  stroke="rgba(148,163,184,0.25)"
                  strokeWidth={1}
                  strokeDasharray="4"
                />
              )
            })}

            {/* y axis labels */}
            {[1, 0.75, 0.5, 0.25, 0].map((t) => {
              const v = Math.round(maxY * t)
              const y = yForValue(v)
              const jt = Math.round(v / 1_000_000)
              return (
                <text key={t} x={padL - 10} y={y + 4} textAnchor="end" fontSize={12} fill="var(--font-teks-tipis)">
                  {v ? `${jt} Jt` : '0'}
                </text>
              )
            })}

            {/* bars */}
            {points.map((p, idx) => {
              const x = xForIndex(idx) - barW / 2
              const y = yForValue(p.bruto)
              const h = padT + innerH - y
              const isHovered = hoveredIdx === idx
              return (
                <rect
                  key={p.year}
                  x={x}
                  y={y}
                  width={barW}
                  height={Math.max(0, h)}
                  rx={3}
                  fill="var(--subjudul-laporan-orange)"
                  opacity={isHovered ? 1 : 0.95}
                  style={{ transition: 'opacity 150ms' }}
                />
              )
            })}

            {/* invisible hover areas */}
            {points.map((p, idx) => {
              const x = xForIndex(idx) - barW
              return (
                <rect
                  key={`hover-${p.year}`}
                  x={x}
                  y={padT}
                  width={barW * 2}
                  height={innerH}
                  fill="transparent"
                  onMouseEnter={() => setHoveredIdx(idx)}
                  onMouseLeave={() => setHoveredIdx(null)}
                  style={{ cursor: 'pointer' }}
                />
              )
            })}

            {/* line */}
            <path d={linePath} fill="none" stroke="var(--subjudul-laporan-blue)" strokeWidth={3} />
            {points.map((p, idx) => {
              const x = xForIndex(idx)
              const y = yForValue(p.neto)
              return <circle key={`c-${p.year}`} cx={x} cy={y} r={4} fill="var(--subjudul-laporan-blue)" />
            })}

            {/* x axis */}
            <line x1={padL} x2={width - padR} y1={padT + innerH} y2={padT + innerH} stroke="rgba(148,163,184,0.35)" strokeWidth={1} />
            {points.map((p, idx) => {
              const x = xForIndex(idx)
              return (
                <text key={`x-${p.year}`} x={x} y={height - 16} textAnchor="middle" fontSize={12} fill="var(--font-teks-tipis)">
                  {p.year}
                </text>
              )
            })}

            {/* tooltip */}
            {hoveredIdx !== null && points[hoveredIdx] && (() => {
              const p = points[hoveredIdx]
              const x = xForIndex(hoveredIdx)
              const tooltipW = 180
              const tooltipH = 70
              let tooltipX = x - tooltipW / 2
              tooltipX = Math.max(padL, Math.min(width - padR - tooltipW, tooltipX))
              const tooltipY = Math.max(padT, yForValue(p.bruto) - tooltipH - 10)

              return (
                <g style={{ pointerEvents: 'none' }}>
                  <polygon
                    points={`${x - 6},${tooltipY + tooltipH} ${x + 6},${tooltipY + tooltipH} ${x},${tooltipY + tooltipH + 8}`}
                    fill="#1f2937"
                  />
                  <rect
                    x={tooltipX}
                    y={tooltipY}
                    width={tooltipW}
                    height={tooltipH}
                    rx={6}
                    fill="#1f2937"
                  />
                  <text
                    x={tooltipX + tooltipW / 2}
                    y={tooltipY + 16}
                    textAnchor="middle"
                    fontSize={12}
                    fontWeight={600}
                    fill="#fff"
                  >
                    {p.year}
                  </text>
                  <circle
                    cx={tooltipX + 12}
                    cy={tooltipY + 34}
                    r={4}
                    fill="var(--subjudul-laporan-orange)"
                  />
                  <text
                    x={tooltipX + 22}
                    y={tooltipY + 38}
                    fontSize={11}
                    fill="#fff"
                  >
                    {legend?.brutoLabel ?? 'SHU Bruto'}: {formatCurrencyIDR(lang, p.bruto)}
                  </text>
                  <circle
                    cx={tooltipX + 12}
                    cy={tooltipY + 52}
                    r={4}
                    fill="var(--subjudul-laporan-blue)"
                  />
                  <text
                    x={tooltipX + 22}
                    y={tooltipY + 56}
                    fontSize={11}
                    fill="#fff"
                  >
                    {legend?.netoLabel ?? 'SHU Neto'}: {formatCurrencyIDR(lang, p.neto)}
                  </text>
                </g>
              )
            })()}

            <desc>{`years ${minYear}-${maxYear}`}</desc>
          </svg>
        </div>
      </div>
    </div>
  )
}
