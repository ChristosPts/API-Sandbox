import KeyValueTable from '../KeyValueTable.jsx'

export default function HeadersTab({ rows, onChange }) {
  return (
    <KeyValueTable
      rows={rows}
      onChange={onChange}
      keyPlaceholder="Header"
      valuePlaceholder="Value"
    />
  )
}
