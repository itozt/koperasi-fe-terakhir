'use client'

import React, { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef } from 'react'

import {
  fetchShuKpis,
  fetchShuTrend,
  fetchShuStatus,
  fetchIncomeStatement,
  fetchAllocationConfig,
  fetchAllocationHistory,
  fetchMemberDistributions,
  fetchShuComparison,
  fetchAuditLog,
  calculateShu as svcCalculateShu,
  lockShuCalculation as svcLockShu,
  saveAllocationConfig as svcSaveAllocation,
  processDistribution as svcProcessDistribution,
  type ShuKpi,
  type ShuTrendPoint,
  type ShuIncomeExpenseRow,
  type ShuAllocationRow,
  type ShuMemberDistributionRow,
  type ShuActivity,
  type ShuStatus,
  type ShuComparisonRow,
  type HistoryItem,
} from './shuService'

import { getAvailableFiscalYears } from './shuHelpers'

/* ═══════════════════════════════════════════════════════════
   Types
   ═══════════════════════════════════════════════════════════ */

interface AsyncSlice<T> {
  data: T | null
  loading: boolean
  error: string | null
}

function emptySlice<T>(): AsyncSlice<T> {
  return { data: null, loading: true, error: null }
}

export interface ShuContextValue {
  year: number
  setYear: (y: number) => void
  fiscalYears: number[]

  kpis: AsyncSlice<ShuKpi[]>
  trend: AsyncSlice<ShuTrendPoint[]>
  shuStatus: AsyncSlice<ShuStatus>
  incomeStatement: AsyncSlice<ShuIncomeExpenseRow[]>
  allocationConfig: AsyncSlice<ShuAllocationRow[]>
  allocationHistory: AsyncSlice<HistoryItem[]>
  memberDistributions: AsyncSlice<ShuMemberDistributionRow[]>
  comparison: AsyncSlice<{ years: number[]; rows: ShuComparisonRow[] }>
  auditLog: AsyncSlice<ShuActivity[]>

  shuNeto: number

  updateAllocationConfig: (rows: ShuAllocationRow[]) => Promise<{ success: boolean; message: string }>
  calculateShu: () => Promise<{ success: boolean; message: string }>
  lockShu: () => Promise<{ success: boolean; message: string }>
  processDistribution: () => Promise<{ success: boolean; message: string }>

  refetchAll: () => void
  refetchSlice: (slice: DataSliceKey) => void
}

export type DataSliceKey =
  | 'kpis'
  | 'trend'
  | 'shuStatus'
  | 'incomeStatement'
  | 'allocationConfig'
  | 'allocationHistory'
  | 'memberDistributions'
  | 'comparison'
  | 'auditLog'

/* ═══════════════════════════════════════════════════════════
   Reducer
   ═══════════════════════════════════════════════════════════ */

interface ShuState {
  year: number
  kpis: AsyncSlice<ShuKpi[]>
  trend: AsyncSlice<ShuTrendPoint[]>
  shuStatus: AsyncSlice<ShuStatus>
  incomeStatement: AsyncSlice<ShuIncomeExpenseRow[]>
  allocationConfig: AsyncSlice<ShuAllocationRow[]>
  allocationHistory: AsyncSlice<HistoryItem[]>
  memberDistributions: AsyncSlice<ShuMemberDistributionRow[]>
  comparison: AsyncSlice<{ years: number[]; rows: ShuComparisonRow[] }>
  auditLog: AsyncSlice<ShuActivity[]>
  epoch: number
}

type ShuAction =
  | { type: 'SET_YEAR'; year: number }
  | { type: 'SLICE_LOADING'; key: DataSliceKey }
  | { type: 'SLICE_SUCCESS'; key: DataSliceKey; data: unknown }
  | { type: 'SLICE_ERROR'; key: DataSliceKey; error: string }
  | { type: 'BUMP_EPOCH' }

function shuReducer(state: ShuState, action: ShuAction): ShuState {
  switch (action.type) {
    case 'SET_YEAR':
      if (action.year === state.year) return state
      return {
        ...state,
        year: action.year,
        kpis: emptySlice(),
        trend: emptySlice(),
        shuStatus: emptySlice(),
        incomeStatement: emptySlice(),
        allocationConfig: emptySlice(),
        allocationHistory: emptySlice(),
        memberDistributions: emptySlice(),
        comparison: emptySlice(),
        auditLog: emptySlice(),
        epoch: state.epoch + 1,
      }
    case 'SLICE_LOADING':
      return { ...state, [action.key]: { ...state[action.key], loading: true, error: null } }
    case 'SLICE_SUCCESS':
      return { ...state, [action.key]: { data: action.data, loading: false, error: null } }
    case 'SLICE_ERROR':
      return { ...state, [action.key]: { ...state[action.key], loading: false, error: action.error } }
    case 'BUMP_EPOCH':
      return {
        ...state,
        kpis: emptySlice(),
        trend: emptySlice(),
        shuStatus: emptySlice(),
        incomeStatement: emptySlice(),
        allocationConfig: emptySlice(),
        allocationHistory: emptySlice(),
        memberDistributions: emptySlice(),
        comparison: emptySlice(),
        auditLog: emptySlice(),
        epoch: state.epoch + 1,
      }
    default:
      return state
  }
}

function makeInitialState(): ShuState {
  return {
    year: 2024,
    kpis: emptySlice(),
    trend: emptySlice(),
    shuStatus: emptySlice(),
    incomeStatement: emptySlice(),
    allocationConfig: emptySlice(),
    allocationHistory: emptySlice(),
    memberDistributions: emptySlice(),
    comparison: emptySlice(),
    auditLog: emptySlice(),
    epoch: 0,
  }
}

/* ═══════════════════════════════════════════════════════════
   Context
   ═══════════════════════════════════════════════════════════ */

const ShuContext = createContext<ShuContextValue | null>(null)

export function useShuContext(): ShuContextValue {
  const ctx = useContext(ShuContext)
  if (!ctx) throw new Error('useShuContext must be used within <ShuProvider>')
  return ctx
}

/* ═══════════════════════════════════════════════════════════
   Provider
   ═══════════════════════════════════════════════════════════ */

export function ShuProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(shuReducer, undefined, makeInitialState)
  const fiscalYears = useMemo(() => getAvailableFiscalYears(), [])

  const setYear = useCallback((y: number) => dispatch({ type: 'SET_YEAR', year: y }), [])
  const refetchAll = useCallback(() => dispatch({ type: 'BUMP_EPOCH' }), [])

  const yearRef = useRef(state.year)
  yearRef.current = state.year

  const fetchSlice = useCallback(
    async (key: DataSliceKey, year: number) => {
      dispatch({ type: 'SLICE_LOADING', key })
      try {
        let data: unknown
        switch (key) {
          case 'kpis':
            data = await fetchShuKpis(year)
            break
          case 'trend':
            data = await fetchShuTrend(year)
            break
          case 'shuStatus':
            data = await fetchShuStatus(year)
            break
          case 'incomeStatement':
            data = await fetchIncomeStatement(year)
            break
          case 'allocationConfig':
            data = await fetchAllocationConfig(year)
            break
          case 'allocationHistory':
            data = await fetchAllocationHistory(year)
            break
          case 'memberDistributions':
            data = await fetchMemberDistributions(year)
            break
          case 'comparison':
            data = await fetchShuComparison([year - 3, year - 2, year - 1, year])
            break
          case 'auditLog':
            data = await fetchAuditLog(year)
            break
        }
        if (yearRef.current === year) {
          dispatch({ type: 'SLICE_SUCCESS', key, data })
        }
      } catch (err) {
        if (yearRef.current === year) {
          dispatch({
            type: 'SLICE_ERROR',
            key,
            error: err instanceof Error ? err.message : 'Terjadi kesalahan',
          })
        }
      }
    },
    [],
  )

  useEffect(() => {
    const year = state.year
    const allKeys: DataSliceKey[] = [
      'kpis',
      'trend',
      'shuStatus',
      'incomeStatement',
      'allocationConfig',
      'allocationHistory',
      'memberDistributions',
      'comparison',
      'auditLog',
    ]
    allKeys.forEach((k) => fetchSlice(k, year))
  }, [state.year, state.epoch, fetchSlice])

  const refetchSlice = useCallback(
    (key: DataSliceKey) => fetchSlice(key, state.year),
    [fetchSlice, state.year],
  )

  const shuNeto = useMemo(() => {
    const rows = state.incomeStatement.data
    if (!rows) return 0
    const row = rows.find((r) => r.labelKey === 'shu.statement.shuNeto')
    return row?.amount ?? 0
  }, [state.incomeStatement.data])

  const updateAllocationConfig = useCallback(
    async (rows: ShuAllocationRow[]): Promise<{ success: boolean; message: string }> => {
      const result = await svcSaveAllocation(state.year, rows)
      if (result.success) {
        dispatch({ type: 'SLICE_SUCCESS', key: 'allocationConfig', data: rows })
        fetchSlice('auditLog', state.year)
        fetchSlice('allocationHistory', state.year)
      }
      return result
    },
    [state.year, fetchSlice],
  )

  const calculateShu = useCallback(async (): Promise<{ success: boolean; message: string }> => {
    const result = await svcCalculateShu(state.year)
    if (result.success) {
      dispatch({ type: 'SLICE_SUCCESS', key: 'shuStatus', data: 'calculated' as ShuStatus })
      fetchSlice('incomeStatement', state.year)
      fetchSlice('kpis', state.year)
      fetchSlice('trend', state.year)
      fetchSlice('auditLog', state.year)
    }
    return result
  }, [state.year, fetchSlice])

  const lockShu = useCallback(async (): Promise<{ success: boolean; message: string }> => {
    const result = await svcLockShu(state.year)
    if (result.success) {
      dispatch({ type: 'SLICE_SUCCESS', key: 'shuStatus', data: 'locked' as ShuStatus })
      fetchSlice('auditLog', state.year)
    }
    return result
  }, [state.year, fetchSlice])

  const processDistribution = useCallback(async (): Promise<{ success: boolean; message: string }> => {
    const result = await svcProcessDistribution(state.year)
    if (result.success) {
      fetchSlice('memberDistributions', state.year)
      fetchSlice('auditLog', state.year)
    }
    return result
  }, [state.year, fetchSlice])

  const value = useMemo<ShuContextValue>(
    () => ({
      year: state.year,
      setYear,
      fiscalYears,
      kpis: state.kpis,
      trend: state.trend,
      shuStatus: state.shuStatus,
      incomeStatement: state.incomeStatement,
      allocationConfig: state.allocationConfig,
      allocationHistory: state.allocationHistory,
      memberDistributions: state.memberDistributions,
      comparison: state.comparison,
      auditLog: state.auditLog,
      shuNeto,
      updateAllocationConfig,
      calculateShu,
      lockShu,
      processDistribution,
      refetchAll,
      refetchSlice,
    }),
    [
      state.year,
      state.kpis,
      state.trend,
      state.shuStatus,
      state.incomeStatement,
      state.allocationConfig,
      state.allocationHistory,
      state.memberDistributions,
      state.comparison,
      state.auditLog,
      setYear,
      fiscalYears,
      shuNeto,
      updateAllocationConfig,
      calculateShu,
      lockShu,
      processDistribution,
      refetchAll,
      refetchSlice,
    ],
  )

  return <ShuContext.Provider value={value}>{children}</ShuContext.Provider>
}
