import {
  BookOpen,
  ListChecks,
  ChartNoAxesCombined,
  FolderTree,
  LayoutDashboard,
} from 'lucide-react'
import {
  preloadQuizFlowPage,
  preloadKnowledgePage,
  preloadDashboardPage,
  preloadPalaceListPage,
  preloadPalaceShelfPage,
  preloadPalaceEditPage,
  preloadProgressPage,
} from '@/app/router/appRoutes'
// 路径归属规则统一由 routeManifest 派生（新增路由请在 manifest 登记）。
import { createNavSectionMatcher, type NavSectionKey } from '@/shared/routing/routeManifest'

export type { NavSectionKey }

export interface NavSectionDefinition {
  key: NavSectionKey
  to: string
  label: string
  icon: typeof LayoutDashboard
  rememberLastVisited: boolean
  matches: (pathname: string) => boolean
  /**
   * Paths whose visits are remembered under this entry, beyond `matches`.
   * Kept separate so the highlight/shell matcher stays one section per path.
   */
  rememberMatches?: (pathname: string) => boolean
  warmup?: () => void
}

export const navSections: NavSectionDefinition[] = [
  {
    key: 'quiz-flow',
    to: '/quiz-flow',
    label: '刷题流',
    icon: ListChecks,
    rememberLastVisited: false,
    matches: createNavSectionMatcher('quiz-flow'),
    warmup: () => {
      void preloadQuizFlowPage()
    },
  },
  {
    key: 'palaces',
    to: '/palaces',
    label: '知识',
    icon: BookOpen,
    rememberLastVisited: true,
    matches: createNavSectionMatcher('palaces'),
    warmup: () => {
      void preloadPalaceShelfPage()
      void preloadPalaceListPage()
      void preloadKnowledgePage()
    },
  },
  {
    key: 'knowledge',
    to: '/palaces/new',
    label: '创建',
    icon: FolderTree,
    rememberLastVisited: true,
    matches: createNavSectionMatcher('knowledge'),
    warmup: () => {
      void preloadPalaceEditPage()
    },
  },
  {
    key: 'progress',
    to: '/dashboard',
    label: '进度',
    icon: ChartNoAxesCombined,
    rememberLastVisited: true,
    matches: createNavSectionMatcher('progress'),
    warmup: () => {
      void preloadDashboardPage()
      void preloadProgressPage()
    },
  },
]
