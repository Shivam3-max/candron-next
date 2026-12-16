import Link from 'next/link'
import { groupStock, volts, type StockLink } from '@/lib/catalog'
import { money } from '@/lib/inventory-format'

const kvaText = (n: number) => n.toLocaleString('en-CA', { maximumFractionDigits: 1 })

/** Every stock item on one page as plain links: size-and-price tables first, then single listings by category. */
export default function StockIndex({ items }: { items: StockLink[] }) {
  if (!items.length) return null
  const { tables, lists } = groupStock(items)
  return (
    <section id="stock" className="section bg-white si-wrap" aria-labelledby="si-title">
      <div className="container">
        <div className="label">Full Stock List</div>
        <h2 id="si-title">All sizes and prices at a glance</h2>
        <p className="si-lead">Pick a size to see its full specification, dimensions and availability. Prices are per unit, before taxes and freight.</p>

        {tables.map(t => (
          <div key={t.category} className="si-block">
            <h3>{t.category}: size and price table</h3>
            <div className="si-scroll">
              <table className="si-table">
                <thead>
                  <tr>
                    <th scope="col">Size</th>
                    {t.pairs.map(p => <th key={`${p.from}${p.to}`} scope="col">{volts(p.from)} to {volts(p.to)}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {t.sizes.map(s => (
                    <tr key={s.kva}>
                      <th scope="row">{kvaText(s.kva)} kVA</th>
                      {s.cells.map((c, i) => (
                        <td key={i}>
                          {c ? <Link href={`/inventory/${c.slug}`} title={c.name}>{c.price !== null ? `${money(c.price, c.currency)}` : 'Request a quote'}</Link> : '–'}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ))}

        <div className="si-lists">
          {lists.map(l => (
            <div key={l.category}>
              <h3>{l.category}</h3>
              <ul>
                {l.items.map(i => (
                  <li key={i.slug}><Link href={`/inventory/${i.slug}`}>{i.name}</Link><span>{i.condition_name}</span></li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
