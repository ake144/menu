import { useState } from 'react'
import { DollarSign, Edit3, Package, Plus, Search, Tags, ToggleLeft, ToggleRight, X } from 'lucide-react'
import { Button, Card, Input, Modal, Select } from '../ui'
import { useStore } from '../store'
import { Product } from '../types'
import { money } from '../utils'

export function MenuPage() {
  const products = useStore(s => s.products)
  const categories = useStore(s => s.categories)
  const toggleProduct = useStore(s => s.toggleProduct)
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All categories')
  const [availability, setAvailability] = useState('All availability')
  const [editing, setEditing] = useState<Product | null | undefined>(undefined)
  const shown = products.filter(p => {
    const searchText = query.toLowerCase()
    const matchesSearch = !searchText || [p.name, p.description, categories.find(c => c.id === p.categoryId)?.name || ''].some(value => value.toLowerCase().includes(searchText))
    const matchesAvailability = availability === 'All availability' || (availability === 'Available' ? p.active : !p.active)
    return matchesSearch && (category === 'All categories' || p.categoryId === category) && matchesAvailability
  })
  const clearFilters = () => { setQuery(''); setCategory('All categories'); setAvailability('All availability') }
  const hasFilters = Boolean(query || category !== 'All categories' || availability !== 'All availability')

  return <>
    <div className="page-heading"><div><p className="muted">Shape the menu your customers come back for.</p><h2>Menu management <span className="count-pill">{shown.length} of {products.length}</span></h2></div><Button onClick={() => setEditing(null)}><Plus size={17}/> Add product</Button></div>
    <div className="menu-summary"><Card><div className="stat-icon green"><Package/></div><div><span>Active products</span><strong>{products.filter(p => p.active).length}</strong><small>across {categories.filter(c => c.active).length} active categories</small></div></Card><Card><div className="stat-icon brown"><Tags/></div><div><span>Categories</span><strong>{categories.length}</strong><small>{categories.filter(c => c.active).length} active</small></div></Card><Card><div className="stat-icon purple"><DollarSign/></div><div><span>Price range</span><strong>{products.length ? `${money(Math.min(...products.map(p => p.price)))} – ${money(Math.max(...products.map(p => p.price)))}` : '—'}</strong><small>ETB per item</small></div></Card></div>
    <Card className="order-filters menu-filters"><div className="filter-header"><div><p className="eyebrow">MENU FILTERS</p><h3>Find a product</h3></div>{hasFilters && <button className="clear-filters" onClick={clearFilters}><X size={14}/> Clear filters</button>}</div><div className="filter-grid"><label className="filter-search"><span>Search products</span><div className="search-wrap"><Search size={18}/><Input value={query} onChange={e => setQuery(e.target.value)} placeholder="Product name, description, or category..."/></div></label><label><span>Category</span><Select value={category} onChange={e => setCategory(e.target.value)}><option>All categories</option>{categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</Select></label><label><span>Availability</span><Select value={availability} onChange={e => setAvailability(e.target.value)}><option>All availability</option><option>Available</option><option>Unavailable</option></Select></label></div></Card>
    <Card className="table-card"><table><thead><tr><th>Product</th><th>Category</th><th>Price</th><th>Variants</th><th>Availability</th><th></th></tr></thead><tbody>{shown.map(p => <tr key={p.id}><td><div className="product-cell"><div className="product-thumb">{p.name.charAt(0)}</div><div><b>{p.name}</b><small>{p.description}</small></div></div></td><td>{categories.find(c => c.id === p.categoryId)?.name || 'Uncategorized'}</td><td><b>{money(p.price)}</b></td><td>{p.variants.length ? `${p.variants.length} sizes` : 'Standard'}</td><td><button className="availability" onClick={() => toggleProduct(p.id)}>{p.active ? <><ToggleRight size={21} className="toggle-on"/> Available</> : <><ToggleLeft size={21}/> Unavailable</>}</button></td><td><button className="icon-button" onClick={() => setEditing(p)}><Edit3 size={16}/></button></td></tr>)}</tbody></table>{shown.length === 0 && <div className="empty-state"><h3>No products found</h3><p>Try a different search or add a product.</p></div>}</Card>
    {editing !== undefined && <ProductForm product={editing} onClose={() => setEditing(undefined)}/>}
  </>
}

function ProductForm({ product, onClose }: { product: Product | null; onClose: () => void }) {
  const allCategories = useStore(s => s.categories)
  const categories = allCategories.filter(c => c.active)
  const save = useStore(s => s.saveProduct)
  const [name, setName] = useState(product?.name || '')
  const [description, setDescription] = useState(product?.description || '')
  const [categoryId, setCategoryId] = useState(product?.categoryId || categories[0]?.id || '')
  const [price, setPrice] = useState(String(product?.price || ''))
  return <Modal title={product ? 'Edit product' : 'Add product'} onClose={onClose}><div className="form-group"><label>Product name<Input value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Americano"/></label><label>Category<Select value={categoryId} onChange={e => setCategoryId(e.target.value)}>{categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</Select></label><label>Description<Input value={description} onChange={e => setDescription(e.target.value)} placeholder="Short description"/></label><label>Starting price (ETB)<Input type="number" min="0" value={price} onChange={e => setPrice(e.target.value)} placeholder="0"/></label>{!categories.length && <p className="form-hint">Add an active category before adding products.</p>}</div><Button className="full-width" disabled={!name.trim() || !categoryId || Number(price) <= 0} onClick={() => { save({ id: product?.id || `product-${Date.now()}`, name: name.trim(), description: description.trim(), categoryId, price: Number(price), active: product?.active ?? true, variants: product?.variants || [] }); onClose() }}>Save product</Button></Modal>
}
