import type { IngredientRequest } from '@/api/ingredient-requests.api'
import { APPROVAL_STATES } from './approvalStates'
export function ApprovalBadge({ status }: { status: IngredientRequest['status'] }) {
  const {label,tone,icon:Icon}=APPROVAL_STATES[status]
  return <span className="kp-approval-badge" data-tone={tone}><Icon size={13} strokeWidth={2}/>{label}</span>
}
