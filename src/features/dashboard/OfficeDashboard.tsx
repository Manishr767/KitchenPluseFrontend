import { Carrot, Ruler, Store } from 'lucide-react'
import { DashboardHeader } from './DashboardHeader'
import { RequestWorkboard } from './RequestWorkboard'
import { OperationsSummary } from './OperationsSummary'
import { useBranches } from '@/features/branches/queries'
import { useIngredientCount, useRecentIngredients } from '@/features/ingredients/queries'
import { useUnits } from '@/features/units/queries'
import { formatDate } from '@/utils/format'
import { RecentList } from './RecentList'
import { StatCard } from './widgets'

/** CENTRAL_OFFICE_STAFF and WAREHOUSE_MANAGER: read access to branches, ingredients and units. */
export function OfficeDashboard({ name }: { name: string }) {
  const branches = useBranches()
  const ingredientsAll = useIngredientCount()
  const ingredientsActive = useIngredientCount(true)
  const units = useUnits()
  const recentIngredients = useRecentIngredients(5)
  const activeBranches = branches.data?.filter((b) => b.active).length ?? 0

  return (
    <>
      <DashboardHeader title={`Welcome back, ${name}`} description="Manage your daily ingredient supply workflow in one place." />

      <div className="mb-6"><RequestWorkboard /></div>
      <details className="kp-disclosure mb-6">
        <summary><span>Reports &amp; activity <small>Request trends and approval status</small></span><span className="kp-disclosure-arrow" aria-hidden="true">+</span></summary>
        <div className="px-4 pb-4 pt-3"><OperationsSummary /></div>
      </details>
      <div className="mb-2 flex items-center justify-between"><h2 className="text-sm font-semibold text-gray-700">Reference data</h2></div>
      <div className="kp-stat-grid sm:grid-cols-3 rounded-lg">
        <StatCard
          label="Branches"
          icon={Store}
          to="/branches"
          value={branches.data?.length}
          loading={branches.isLoading}
          error={branches.isError}
          derived
          footnote={branches.data && `${activeBranches} active · ${branches.data.length - activeBranches} inactive`}
        />
        <StatCard
          label="Ingredients"
          icon={Carrot}
          to="/ingredients"
          value={ingredientsAll.data}
          loading={ingredientsAll.isLoading}
          error={ingredientsAll.isError}
          footnote={ingredientsActive.data !== undefined ? `${ingredientsActive.data} active` : undefined}
        />
        <StatCard
          label="Units"
          icon={Ruler}
          to="/units"
          value={units.data?.length}
          loading={units.isLoading}
          error={units.isError}
          derived
        />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <RecentList
          title="Branches"
          viewAllTo="/branches"
          loading={branches.isLoading}
          error={branches.error}
          onRetry={() => branches.refetch()}
          emptyTitle="No branches yet"
          rows={branches.data?.slice(0, 5).map((b) => ({
            id: b.id,
            title: b.name,
            subtitle: `${b.code} · ${b.address}`,
            meta: b.active ? 'Active' : 'Inactive',
            to: `/branches/${b.id}`,
          }))}
        />
        <RecentList
          title="Newest ingredients"
          viewAllTo="/ingredients"
          loading={recentIngredients.isLoading}
          error={recentIngredients.error}
          onRetry={() => recentIngredients.refetch()}
          emptyTitle="No ingredients yet"
          rows={recentIngredients.data?.content.map((i) => ({
            id: i.id,
            title: i.name,
            subtitle: `Counted in ${i.stockUnit.name} (${i.stockUnit.symbol})`,
            meta: formatDate(i.createdAt),
            to: `/ingredients/${i.id}`,
          }))}
        />
      </div>
    </>
  )
}
