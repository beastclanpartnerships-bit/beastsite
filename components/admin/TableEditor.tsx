"use client";

import { useState } from "react";

type Props = { name: string; initial: string[][] | null };

const DEFAULT: string[][] = [
  ["Ukuran", "Lebar dada (cm)", "Panjang (cm)"],
  ["S", "", ""],
  ["M", "", ""]
];

// Editor tabel sederhana: tambah/hapus baris dan kolom, isi setiap sel.
// Nilainya disimpan sebagai JSON di input tersembunyi.
export default function TableEditor({ name, initial }: Props) {
  const [rows, setRows] = useState<string[][]>(initial && initial.length ? initial : []);
  const cols = Math.max(0, ...rows.map((r) => r.length));

  const setCell = (r: number, c: number, value: string) =>
    setRows((prev) => prev.map((row, ri) => (ri === r ? row.map((cell, ci) => (ci === c ? value : cell)) : row)));
  const addRow = () => setRows((prev) => [...prev, Array(Math.max(cols, 1)).fill("")]);
  const addCol = () => setRows((prev) => (prev.length ? prev.map((row) => [...row, ""]) : [[""]]));
  const delRow = (r: number) => setRows((prev) => prev.filter((_, i) => i !== r));
  const delCol = (c: number) => setRows((prev) => prev.map((row) => row.filter((_, i) => i !== c)));

  return (
    <div className="table-editor">
      <input type="hidden" name={name} value={JSON.stringify(rows.map((r) => r.map((c) => c ?? "")))} />

      {rows.length === 0 ? (
        <button type="button" className="admin-btn admin-btn-ghost-dark" onClick={() => setRows(DEFAULT)}>
          + BUAT TABEL (contoh ukuran)
        </button>
      ) : (
        <div className="table-scroll">
          <table className="table-edit">
            <tbody>
              {rows.map((row, r) => (
                <tr key={r}>
                  {Array.from({ length: cols }).map((_, c) => (
                    <td key={c} className={r === 0 ? "is-head" : ""}>
                      <input
                        value={row[c] ?? ""}
                        onChange={(e) => setCell(r, c, e.target.value)}
                        placeholder={r === 0 ? "Judul kolom" : "Isi"}
                        aria-label={`Baris ${r + 1} kolom ${c + 1}`}
                      />
                    </td>
                  ))}
                  <td className="table-tools">
                    <button type="button" onClick={() => delRow(r)} aria-label={`Hapus baris ${r + 1}`}>× baris</button>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                {Array.from({ length: cols }).map((_, c) => (
                  <td key={c} className="table-tools">
                    <button type="button" onClick={() => delCol(c)} aria-label={`Hapus kolom ${c + 1}`}>× kolom</button>
                  </td>
                ))}
              </tr>
            </tfoot>
          </table>
        </div>
      )}

      {rows.length > 0 && (
        <div className="table-actions">
          <button type="button" className="admin-btn admin-btn-ghost-dark" onClick={addRow}>+ BARIS</button>
          <button type="button" className="admin-btn admin-btn-ghost-dark" onClick={addCol}>+ KOLOM</button>
          <button type="button" className="admin-btn admin-btn-danger" onClick={() => setRows([])}>HAPUS TABEL</button>
        </div>
      )}
    </div>
  );
}
