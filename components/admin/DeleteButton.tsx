"use client";

export default function DeleteButton({ action, label }: { action: () => Promise<void>; label: string }) {
  return (
    <form
      action={action}
      onSubmit={(e) => {
        if (!window.confirm(`Hapus "${label}"? Tindakan ini tidak bisa dibatalkan.`)) e.preventDefault();
      }}
    >
      <button type="submit" className="admin-btn admin-btn-danger">HAPUS</button>
    </form>
  );
}
