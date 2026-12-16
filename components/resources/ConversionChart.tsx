import type { ReactNode } from 'react'

/** Reference chart under a calculator: a short direct answer, the table, notes and worked examples. No client code. */
export default function ConversionChart({ id, label, title, answer, columns, rows, note, examples = [] }: {
  id: string
  label: string
  title: string
  answer: ReactNode
  columns: string[]
  rows: string[][]
  note?: ReactNode
  examples?: { q: string; a: ReactNode }[]
}) {
  return (
    <section id={id} className="section bg-white rc-wrap" aria-labelledby={`${id}-title`}>
      <div className="container">
        <div className="label">{label}</div>
        <h2 id={`${id}-title`}>{title}</h2>
        <p className="rc-answer">{answer}</p>
        <div className="rc-scroll">
          <table className="rc-table">
            <thead><tr>{columns.map(c => <th key={c} scope="col">{c}</th>)}</tr></thead>
            <tbody>
              {rows.map(r => <tr key={r[0]}>{r.map((c, i) => i === 0 ? <th key={i} scope="row">{c}</th> : <td key={i}>{c}</td>)}</tr>)}
            </tbody>
          </table>
        </div>
        {note && <p className="rc-note">{note}</p>}
        {examples.length > 0 && (
          <div className="rc-examples">
            {examples.map(e => <div key={e.q}><h3>{e.q}</h3><p>{e.a}</p></div>)}
          </div>
        )}
      </div>
    </section>
  )
}
