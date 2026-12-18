
import { loginAdmin } from "./actions";

export default function AdminLoginPage() {
  return (
    <main>
      <h1>Career Colours Admin Login</h1>

      <form action={loginAdmin}>
        <input
          name="email"
          type="email"
          required
          placeholder="Admin email"
        />

        <input
          name="password"
          type="password"
          required
          placeholder="Password"
        />

        <button type="submit">
          Log in
        </button>
      </form>
    </main>
  );
}
