import { Suspense } from 'react'
import { Navigate, Route, Routes, useLocation, type Location } from 'react-router-dom'
import { RouteErrorBoundary } from '@/app/providers/RouteErrorBoundary'
import { InsightsPageLoading } from '@/pages/insights/InsightsPageLoading'
import { ProgressWorkspaceLayout } from '@/pages/progress/ProgressWorkspaceLayout'
import { LoadingState } from '@/shared/components/state-placeholders'
import { lazyWithRetry } from '@/shared/lib/lazyWithRetry'
import { readLastPageHistoryWorkspacePath } from '@/shared/page-history/pageHistoryStore'
import { resolveRouteFallbackTarget } from '@/shared/routing/routeManifest'

export const preloadPalaceViewPage = () => import('@/app/router/PalaceViewPage')
export const preloadDashboardPage = () => import('@/pages/insights/InsightsPage')
export const preloadPalaceListPage = () => import('@/pages/library/PalaceListPage')
export const preloadPalaceShelfPage = () => import('@/pages/library/PalaceLibraryPage')
export const preloadQuizFlowPage = () => import('@/pages/today/FreestyleQuizPage')
export const preloadKnowledgePage = () => import('@/pages/library/KnowledgeLibraryPage')
export const preloadProgressPage = () => import('@/pages/progress/ProgressPage')
export const preloadPalaceEditPage = () => import('@/pages/create/PalaceEditorPage')
export const preloadPalaceUnitRatingPage = () => import('@/pages/create/PalaceUnitRatingPage')
export const preloadPalaceQuizPage = () => import('@/pages/create/QuizWorkspacePage')
export const preloadPalaceReviewPage = () => import('@/pages/library/PalaceReviewPage')
export const preloadProfilePage = () => import('@/pages/settings/SettingsOverviewPage')

export function preloadPracticeRoutes() {
  void preloadPalaceEditPage()
  void preloadPalaceViewPage()
  void preloadPalaceQuizPage()
}

const KnowledgePage = lazyWithRetry(preloadKnowledgePage)
const DashboardPage = lazyWithRetry(preloadDashboardPage)
const PalaceListPage = lazyWithRetry(preloadPalaceListPage)
const PalaceShelfPage = lazyWithRetry(preloadPalaceShelfPage)
const QuizFlowPage = lazyWithRetry(preloadQuizFlowPage)
const ProgressPage = lazyWithRetry(preloadProgressPage)

const PalaceEditPage = lazyWithRetry(preloadPalaceEditPage)
const PalaceUnitRatingPage = lazyWithRetry(preloadPalaceUnitRatingPage)
const PalaceViewPage = lazyWithRetry(preloadPalaceViewPage)
const PalaceQuizPage = lazyWithRetry(preloadPalaceQuizPage)
const PalaceReviewPage = lazyWithRetry(preloadPalaceReviewPage)
const ProfilePage = lazyWithRetry(preloadProfilePage)
const ProfileFeedbackPage = lazyWithRetry(() => import('@/pages/settings/FeedbackSettingsPage'))
const ProfileAiPage = lazyWithRetry(() => import('@/pages/settings/AiSettingsPage'))
const DevTokensPage = lazyWithRetry(() => import('@/app/dev/DevTokensPage'))

function RouteFallback({ pathname }: { pathname: string }) {
  if (pathname === '/dashboard') return <InsightsPageLoading />
  return <LoadingState text="正在加载页面…" />
}

// 路由注册清单与回退规则统一在 @/shared/routing/routeManifest 维护；
// 这里保留 re-export 以维持既有调用方与测试的导入路径。
export { resolveRouteFallbackTarget }

function RouteNotFound({ pathname }: { pathname: string }) {
  const target = resolveRouteFallbackTarget(pathname)
  return <Navigate to={target} replace />
}

export function resolveStartupRedirectTarget(lastWorkspacePath: string | null) {
  const pathname = lastWorkspacePath?.split(/[?#]/, 1)[0]
  return pathname && pathname !== '/' ? lastWorkspacePath : '/quiz-flow'
}

function StartupRedirect() {
  return <Navigate to={resolveStartupRedirectTarget(readLastPageHistoryWorkspacePath())} replace />
}

export function AppRoutes({ location }: { location?: Location }) {
  // A resident route always passes its own stored location. In that case the
  // route table must NOT read the router's live location: `useLocation`
  // subscribes the caller to every navigation, which re-rendered each hidden
  // resident page's entire subtree on every route change. Only the non-resident
  // path (no `location` prop) needs the live value.
  if (location) return <AppRouteTable location={location} />
  return <LiveLocationRouteTable />
}

function LiveLocationRouteTable() {
  const location = useLocation()
  return <AppRouteTable location={location} />
}

function AppRouteTable({ location }: { location: Location }) {
  const fallbackPathname = location.pathname || '/'
  return (
    <Suspense fallback={<RouteFallback pathname={fallbackPathname} />}>
      <RouteErrorBoundary resetKey={fallbackPathname}>
        <Routes location={location}>
          <Route path="/" element={<StartupRedirect />} />
          <Route element={<ProgressWorkspaceLayout />}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/progress" element={<ProgressPage />} />
          </Route>
          <Route path="/growth" element={<Navigate to="/dashboard" replace />} />
          <Route path="/quiz-flow" element={<QuizFlowPage />} />
          <Route path="/freestyle" element={<Navigate to="/quiz-flow" replace />} />
          <Route path="/freestyle/quiz" element={<Navigate to="/quiz-flow" replace />} />
          <Route path="/freestyle-2" element={<Navigate to="/quiz-flow" replace />} />
          <Route path="/today" element={<Navigate to="/dashboard" replace />} />
          <Route path="/palaces" element={<PalaceShelfPage />} />
          <Route path="/palaces/list" element={<PalaceListPage />} />
          <Route path="/palaces/new" element={<PalaceEditPage />} />
          {/* 保留：若删除此行，/palaces/quiz 会被下面的 /palaces/:id 捕获并落到 NaN 坏页。 */}
          <Route path="/palaces/quiz" element={<Navigate to="/palaces" replace />} />
          <Route path="/palaces/:id" element={<PalaceViewPage />} />
          <Route path="/palaces/:id/review" element={<PalaceReviewPage />} />
          <Route path="/palaces/:id/quiz" element={<PalaceQuizPage />} />
          <Route path="/palaces/:id/edit" element={<PalaceEditPage />} />
          <Route path="/palaces/:id/units" element={<PalaceUnitRatingPage />} />
          <Route path="/knowledge" element={<KnowledgePage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/profile/feedback" element={<ProfileFeedbackPage />} />
          <Route path="/profile/ai" element={<ProfileAiPage />} />
          {import.meta.env.DEV ? <Route path="/dev/tokens" element={<DevTokensPage />} /> : null}
          <Route path="*" element={<RouteNotFound pathname={fallbackPathname} />} />
        </Routes>
      </RouteErrorBoundary>
    </Suspense>
  )
}
