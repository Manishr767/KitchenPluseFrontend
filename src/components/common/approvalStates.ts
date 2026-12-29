import { CheckCircle2, Clock3, CircleMinus, XCircle, FileText } from 'lucide-react'
export const APPROVAL_STATES = {
  SUBMITTED:{label:'Awaiting review',tone:'amber',icon:Clock3},
  APPROVED:{label:'Approved',tone:'jade',icon:CheckCircle2},
  PARTIALLY_APPROVED:{label:'Partially approved',tone:'blue',icon:CircleMinus},
  REJECTED:{label:'Rejected',tone:'red',icon:XCircle},
  DRAFT:{label:'Draft',tone:'slate',icon:FileText},
} as const
