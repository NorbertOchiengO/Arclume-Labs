// Database access for admin-managed FAQs and products. Every call runs as the signed-in user, so
// row-level security decides what is allowed; this code cannot widen it.
const FAQ_COLS = 'id, category, question, answer, link_label, link_to, position, published'
const PRODUCT_COLS = 'id, slug, name, category, status, tagline, overview, problem, audience, industries, features, technical, pricing, image_url, related, published, position'
const PROJECT_COLS = 'id, slug, title, category, type, description, highlights, challenge, solution, technologies, url, alt_url, alt_label, source_url, image_url, palette, featured, published, position'
const SERVICE_COLS = 'id, slug, number, title, description, serves, capabilities, visible, position'
const IMAGE_TYPES = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' }
export const MAX_IMAGE_BYTES = 2 * 1024 * 1024

export function createContentAdapter(client) {
  const list = async (table, cols, order) => {
    let query = client.from(table).select(cols)
    for (const [column, ascending] of order) query = query.order(column, { ascending })
    const { data, error } = await query
    if (error) throw error
    return data
  }
  const save = async (table, cols, row) => {
    const { id, ...fields } = row
    const query = id ? client.from(table).update(fields).eq('id', id) : client.from(table).insert(fields)
    const { data, error } = await query.select(cols).single()
    if (error) throw error
    return data
  }
  const remove = async (table, id) => {
    const { data, error } = await client.from(table).delete().eq('id', id).select('id')
    if (error) throw error
    if (!data?.length) throw new Error('Nothing was deleted.') // blocked by row-level security or already gone
  }

  const upload = async (bucket, file) => {
    const extension = IMAGE_TYPES[file.type]
    if (!extension) throw new Error('Use a JPEG, PNG or WebP image.')
    if (file.size > MAX_IMAGE_BYTES) throw new Error('The image must be 2 MB or smaller.')
    const path = `${crypto.randomUUID()}.${extension}`
    const { error } = await client.storage.from(bucket).upload(path, file, { contentType: file.type, upsert: false })
    if (error) throw error
    return client.storage.from(bucket).getPublicUrl(path).data.publicUrl
  }

  return {
    listFaqs: () => list('faqs', FAQ_COLS, [['category', true], ['position', true]]),
    saveFaq: (row) => save('faqs', FAQ_COLS, row),
    deleteFaq: (id) => remove('faqs', id),
    listProducts: () => list('products', PRODUCT_COLS, [['position', true], ['created_at', true]]),
    saveProduct: (row) => save('products', PRODUCT_COLS, row),
    deleteProduct: (id) => remove('products', id),
    uploadProductImage: (file) => upload('product-images', file),
    listProjects: () => list('projects', PROJECT_COLS, [['position', true], ['created_at', true]]),
    saveProject: (row) => save('projects', PROJECT_COLS, row),
    deleteProject: (id) => remove('projects', id),
    uploadProjectImage: (file) => upload('project-images', file),
    listServices: () => list('services', SERVICE_COLS, [['position', true]]),
    async saveService({ id, description, serves, capabilities, visible }) {
      // Only wording and visibility can change; the database refuses anything else.
      const { data, error } = await client.from('services').update({ description, serves, capabilities, visible }).eq('id', id).select(SERVICE_COLS).single()
      if (error) throw error
      return data
    },
    async getSettings() {
      const { data, error } = await client.from('site_settings').select('*').eq('id', true).single()
      if (error) throw error
      return data
    },
    async saveSettings(fields) {
      const { id, updated_at, ...allowed } = fields // eslint-disable-line no-unused-vars
      const { data, error } = await client.from('site_settings').update(allowed).eq('id', true).select('*').single()
      if (error) throw error
      return data
    },
  }
}
