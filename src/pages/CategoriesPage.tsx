import { useState } from 'react'
import { Edit3, Plus, ToggleLeft, ToggleRight } from 'lucide-react'
import { Button, Card, Input, Modal } from '../ui'
import { useStore } from '../store'
import { Category } from '../types'

export function CategoriesPage() {
  const categories = useStore(s => s.categories)
  const products = useStore(s => s.products)
  const toggleCategory = useStore(s => s.toggleCategory)
  const [editing, setEditing] = useState<Category | null | undefined>(undefined)
  const activeCount = categories.filter(category => category.active).length

  return <>
    <div className="page-heading"><div><p className="muted">Organize the products available on your menu.</p><h2>Category management</h2></div><Button onClick={() => setEditing(null)}><Plus size={17}/> Add category</Button></div>
    <div className="menu-summary"><Card><span>Total categories</span><strong>{categories.length}</strong><small>Across your menu</small></Card><Card><span>Active categories</span><strong>{activeCount}</strong><small>Available for ordering</small></Card><Card><span>Products assigned</span><strong>{products.length}</strong><small>Across all categories</small></Card></div>
    <div className="section-heading"><div><p className="eyebrow">YOUR MENU STRUCTURE</p><h3>Categories <span className="count-pill">{categories.length}</span></h3></div></div>
    {categories.length ? <div className="category-grid">{categories.map(category => <Card className="category-card" key={category.id}><div className="category-card-copy"><b>{category.name}</b><small>{category.description || 'No description'}</small><span>{products.filter(product => product.categoryId === category.id).length} items · {category.active ? 'Active' : 'Hidden'}</span></div><div className="category-actions"><button className="availability" aria-label={`${category.active ? 'Hide' : 'Show'} ${category.name}`} onClick={() => toggleCategory(category.id)}>{category.active ? <><ToggleRight size={21} className="toggle-on"/> Active</> : <><ToggleLeft size={21}/> Hidden</>}</button><button className="icon-button" aria-label={`Edit ${category.name}`} onClick={() => setEditing(category)}><Edit3 size={16}/></button></div></Card>)}</div> : <Card className="empty-state"><h3>No categories yet</h3><p>Add your first category to organize menu products.</p><Button onClick={() => setEditing(null)}><Plus size={16}/> Add category</Button></Card>}
    {editing !== undefined && <CategoryForm category={editing} onClose={() => setEditing(undefined)}/>}
  </>
}

function CategoryForm({ category, onClose }: { category: Category | null; onClose: () => void }) {
  const save = useStore(s => s.saveCategory)
  const [name, setName] = useState(category?.name || '')
  const [description, setDescription] = useState(category?.description || '')
  return <Modal title={category ? 'Edit category' : 'Add category'} onClose={onClose}><div className="form-group"><label>Category name<Input autoFocus value={name} onChange={event => setName(event.target.value)} placeholder="e.g. Breakfast"/></label><label>Description<Input value={description} onChange={event => setDescription(event.target.value)} placeholder="What belongs in this category?"/></label></div><Button className="full-width" disabled={!name.trim()} onClick={() => { save({ id: category?.id || `category-${Date.now()}`, name: name.trim(), description: description.trim(), active: category?.active ?? true }); onClose() }}>Save category</Button></Modal>
}
