import KeyValueTable from '../KeyValueTable.jsx'

export default function ParamsTab({ rows, onChange }) {
  return (
    <KeyValueTable
      rows={rows}
      onChange={onChange}
      keyPlaceholder="Parameter"
      valuePlaceholder="Value"
    />
  )
}
