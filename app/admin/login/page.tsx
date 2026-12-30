import "../admin.css";
import LoginForm from "./LoginForm";
import ThemeToggle from "@/components/theme/ThemeToggle";

export const metadata = { title: "Login Admin — BEASTCLAN", robots: { index: false, follow: false } };

export default function AdminLoginPage() {
  return (
    <main className="admin-login">
      <div className="admin-login-card">
        <div className="admin-login-theme"><ThemeToggle /></div>
        <p className="admin-kicker">BEASTCLAN® / ADMIN</p>
        <h1>MASUK TIM</h1>
        <p className="admin-muted">Masuk menggunakan akun Supabase Auth (email/username dan password) yang dibuat oleh pemilik database.</p>
        <LoginForm />
      </div>
    </main>
  );
}
