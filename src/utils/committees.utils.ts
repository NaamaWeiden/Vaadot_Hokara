import type { CommitteeForm, CommitteePayload } from '@/types/treeTypes'
import { toOdata } from '@/utils/dateUtils'

// Converts the committee form to the body the server expects when creating a committee.
// Not sent: the start date and the viewers - the server does not save them.
export function toCommitteePayload(form: CommitteeForm): CommitteePayload {
  return {
    YP: form.type,
    UNIT_OBJID: form.unitId,
    UNIT_OTYPE: form.unitOtype,
    // The date input gives "YYYY-MM-DD"; the time is added so it is read as local midnight and not as UTC
    END_DATE: toOdata(new Date(`${form.endDate}T00:00:00`)),
    QUERIES: form.displayColumns.join(','),
    DESCRIPTION: form.name,
    CommitteePernrs: form.managers.map((manager) => ({ Pernr: manager.pernr })),
  }
}
