import { useState } from 'react'
import {
  DashboardNewPalacesCard,
  StudyHeatmap,
  useDashboardOverview,
} from '@/modules/dashboard/public'
import { PageContainer } from '@/shared/components/layout/PageLayout'
import { ErrorState } from '@/shared/components/state-placeholders'
import { Button } from '@/shared/components/ui/button'
import { cn } from '@/shared/lib/utils'
import { InsightsPageLoading } from '@/pages/insights/InsightsPageLoading'

type OverviewPane = 'activity' | 'palaces'

const OVERVIEW_PANES: Array<{ value: OverviewPane; label: string }> = [
  { value: 'activity', label: '动态' },
  { value: 'palaces', label: '宫殿' },
]

function PaneSwitch<T extends string>({ panes, value, onChange, label }: {
  panes: Array<{ value: T; label: string }>
  value: T
  onChange: (value: T) => void
  label: string
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className="inline-flex h-9 items-center rounded-lg bg-muted p-1 max-sm:flex max-sm:w-full lg:hidden"
    >
      {panes.map((pane) => (
        <button
          key={pane.value}
          type="button"
          aria-pressed={value === pane.value}
          onClick={() => onChange(pane.value)}
          className={cn(
            'rounded-md px-2.5 py-1 text-sm font-medium text-muted-foreground transition-[color,background-color,box-shadow] duration-200 max-sm:flex-1',
            value === pane.value && 'bg-card text-foreground shadow-[0_0_0_1px_var(--color-border),0_1px_3px_rgb(0_0_0/0.08)]',
          )}
        >
          {pane.label}
        </button>
      ))}
    </div>
  )
}

function paneClass(active: boolean) {
  return cn('min-h-0 flex-col gap-3 overflow-y-auto lg:flex', active ? 'flex' : 'hidden')
}

export default function Dashboard() {
  const { data, error: loadError, reload: loadDashboard } = useDashboardOverview()
  const [overviewPane, setOverviewPane] = useState<OverviewPane>('activity')

  if (!data && loadError) {
    return (
      <div className="flex flex-col gap-4">
        <ErrorState
          title="今日学案加载失败"
          description={loadError}
          action={
            <Button type="button" variant="outline" size="sm" onClick={() => void loadDashboard().catch(() => undefined)}>
              重新加载
            </Button>
          }
        />
      </div>
    )
  }

  if (!data) {
    return <InsightsPageLoading />
  }

  return (
    <PageContainer wide className="dashboard-fit gap-3">
      <div className="flex shrink-0 flex-wrap items-end gap-x-4 gap-y-2 px-1 pt-1">
        <div className="min-w-0">
          <h1 className="text-[26px] font-semibold leading-tight sm:text-[32px] sm:leading-[1.15]">今日学案</h1>
          <p className="ma-figure text-[12px] text-muted-foreground">
            {new Intl.DateTimeFormat('zh-CN', { month: 'long', day: 'numeric', weekday: 'long' }).format(new Date())}
          </p>
        </div>
        <div className="w-full sm:ml-auto sm:w-auto">
          <PaneSwitch<OverviewPane> panes={OVERVIEW_PANES} value={overviewPane} onChange={setOverviewPane} label="概览分区" />
        </div>
      </div>

      <div className="grid min-h-0 flex-1 grid-cols-1 grid-rows-1 gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
        <div className={cn(paneClass(overviewPane === 'activity'), 'lg:overflow-visible')}>
          <StudyHeatmap className="shrink-0" />
        </div>

        <div className={cn(paneClass(overviewPane === 'palaces'), 'lg:flex-1 lg:overflow-visible')}>
          <DashboardNewPalacesCard
            data={data}
            className={data.today_new_palace_count > 0 ? 'min-h-45 flex-1' : 'shrink-0'}
          />
        </div>
      </div>
    </PageContainer>
  )
}
