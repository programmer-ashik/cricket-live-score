export const Table = ({ headers, data, renderRow, className = "" }) => {
  return (
    <div className={`overflow-x-auto ${className}`}>
      <table className='w-full'>
        <thead>
          <tr className='border-b border-sport-border'>
            {headers.map((header, idx) => (
              <th
                key={idx}
                className='text-left py-3 px-4 text-slate-400 font-semibold text-sm'
              >
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>{data.map((item, idx) => renderRow(item, idx))}</tbody>
      </table>
    </div>
  );
};
