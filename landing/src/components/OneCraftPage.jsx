import '../styles/OneCraftPage.css'

export function PageContent({ children, className = '' }) {
  return (
    <main className={`detail-page ${className}`.trim()} id="main-content" tabIndex={-1}>
      {children}
    </main>
  )
}

export function PageTitle({ eyebrow, title, children }) {
  return (
    <header className="detail-title" id="page-intro" tabIndex={-1}>
      <p className="app-eyebrow">{eyebrow}</p>
      <h1>{title}</h1>
      {children && <p className="detail-lede">{children}</p>}
    </header>
  )
}

export function FeatureList({ items, label }) {
  return (
    <ul className="detail-panel detail-feature-list" aria-label={label}>
      {items.map(({ title, description, tags }) => (
        <li className="detail-feature" key={title}>
          <h2>{title}</h2>
          <p>{description}</p>
          {tags && (
            <div className="detail-tags">
              {tags.map(tag => <span key={tag}>{tag}</span>)}
            </div>
          )}
        </li>
      ))}
    </ul>
  )
}
