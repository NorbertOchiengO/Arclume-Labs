// Real data access for the admin dashboard. Every call runs as the signed-in user, so row-level
// security in the database decides what is allowed; this code cannot widen it.
const COLUMNS =
  'id, created_at, updated_at, name, email, organization, phone, interest, budget, timeline, reference, message, status, internal_notes, notification_sent'

export function createSupabaseAdapter(client) {
  return {
    async listEnquiries() {
      const { data, error } = await client.from('enquiries').select(COLUMNS).order('created_at', { ascending: false }).limit(500)
      if (error) throw error
      return data
    },
    async updateEnquiry(id, patch) {
      const allowed = {}
      if (patch.status !== undefined) allowed.status = patch.status
      if (patch.internal_notes !== undefined) allowed.internal_notes = patch.internal_notes
      const { data, error } = await client.from('enquiries').update(allowed).eq('id', id).select(COLUMNS).single()
      if (error) throw error
      return data
    },
    async deleteEnquiry(id) {
      const { data, error } = await client.from('enquiries').delete().eq('id', id).select('id')
      if (error) throw error
      if (!data?.length) throw new Error('Nothing was deleted.') // blocked by row-level security or already gone
    },
  }
}
