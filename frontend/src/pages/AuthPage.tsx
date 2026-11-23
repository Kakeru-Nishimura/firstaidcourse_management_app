import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router";
import { loginApi, registerApi } from "../api/auth";

type Role = "ORGANIZER" | "ATTENDEE";

const labelClass = "mb-1.5 block text-sm font-semibold text-slate-900";
const fieldClass =
  "min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-base text-slate-950 placeholder:text-slate-500 focus-visible:border-blue-700 focus-visible:outline-2 focus-visible:outline-blue-700";
const submitClass =
  "min-h-11 w-full cursor-pointer rounded-lg border px-4 py-2.5 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 disabled:cursor-wait disabled:border-slate-200 disabled:bg-slate-200 disabled:text-slate-600";
const sectionLinkClass =
  "inline-flex min-h-11 items-center rounded-sm text-sm font-medium text-blue-800 underline underline-offset-4 hover:text-blue-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700";

export default function AuthPage() {
  const navigate = useNavigate();

  // register用
  const [registerName, setRegisterName] = useState("");
  const [registerEmail, setRegisterEmail] = useState("");
  const [registerPassword, setRegisterPassword] = useState("");
  const [registerRole, setRegisterRole] = useState<Role>("ATTENDEE")

  //login用
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  // formの状態管理
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const registerHandler = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      await registerApi(registerName, registerEmail, registerPassword, registerRole);

      setRegisterName("");
      setRegisterEmail("");
      setRegisterPassword("");
      setRegisterRole("ATTENDEE");
      
      console.log("成功");

      navigate("/auth");
    } catch (error) {
      console.error(error);
      setError("新規登録に失敗しました");
    }finally {
      setLoading(false);
    }
  };

  const loginHandler = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      await loginApi(loginEmail, loginPassword);
      console.log("login成功");

      navigate("/");
    } catch (error) {
      console.error(error);
      setError("ログインに失敗しました");
    }finally {
      setLoading(false);
    }
  };

  return (
    <main lang="ja" className="bg-linear-to-b from-slate-50 via-slate-50 to-white text-slate-900">
      <div className="mx-auto max-w-5xl px-4 pt-7 pb-12 sm:px-6 sm:pt-10 sm:pb-16 lg:px-8">
        <h1 className="mb-5 text-2xl leading-tight font-bold tracking-tight text-slate-950 sm:mb-7 sm:text-4xl">
          ログイン・新規登録
        </h1>

        {error && (
          <p role="alert" className="sticky top-3 z-10 mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800">
            {error}
          </p>
        )}

        <div className="grid items-start gap-5 md:grid-cols-2 md:gap-6">
          <section aria-labelledby="login-heading" className="rounded-2xl border border-slate-200 bg-white shadow-sm shadow-slate-900/5">
            <div className="rounded-t-2xl border-b border-blue-100 bg-blue-50 px-5 py-4 sm:px-6">
              <h2 id="login-heading" tabIndex={-1} className="scroll-mt-4 text-lg font-bold text-blue-950">
                ログイン
              </h2>
            </div>

            <form method="POST" onSubmit={loginHandler} className="space-y-4 p-5 sm:p-6" aria-label="loginForm">
              <div>
                <label htmlFor="login-email" className={labelClass}>メールアドレス</label>
                <input
                  id="login-email"
                  type="email"
                  name="email"
                  autoComplete="username"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  required
                  className={fieldClass}
                />
              </div>
              <div>
                <label htmlFor="login-password" className={labelClass}>パスワード</label>
                <input
                  id="login-password"
                  type="password"
                  name="password"
                  autoComplete="current-password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  required
                  className={fieldClass}
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className={`${submitClass} mt-1 border-blue-700 bg-blue-700 text-white hover:bg-blue-800`}
              >
                {loading ? "ログイン中・・・" : "ログイン"}
              </button>
            </form>

            <div className="border-t border-slate-100 px-5 py-1.5 text-center sm:px-6 md:hidden">
              <a href="#register-heading" className={sectionLinkClass}>新規登録へ</a>
            </div>
          </section>

          <section aria-labelledby="register-heading" className="rounded-2xl border border-slate-200 bg-white shadow-sm shadow-slate-900/5">
            <div className="border-b border-slate-100 px-5 py-4 sm:px-6">
              <h2 id="register-heading" tabIndex={-1} className="scroll-mt-4 text-lg font-bold text-slate-950">
                新規登録
              </h2>
            </div>

            <form method="POST" onSubmit={registerHandler} className="space-y-4 p-5 sm:p-6" aria-label="registerForm">
              <div>
                <label htmlFor="register-name" className={labelClass}>名前</label>
                <input
                  id="register-name"
                  type="text"
                  name="name"
                  autoComplete="name"
                  value={registerName}
                  onChange={(e) => setRegisterName(e.target.value)}
                  required
                  className={fieldClass}
                />
              </div>
              <div>
                <label htmlFor="register-email" className={labelClass}>メールアドレス</label>
                <input
                  id="register-email"
                  type="email"
                  name="email"
                  autoComplete="username"
                  value={registerEmail}
                  onChange={(e) => setRegisterEmail(e.target.value)}
                  required
                  className={fieldClass}
                />
              </div>
              <div>
                <div className="mb-1.5 flex flex-wrap items-baseline justify-between gap-x-2">
                  <label htmlFor="register-password" className="text-sm font-semibold text-slate-900">パスワード</label>
                  <span id="register-password-hint" className="text-xs text-slate-600">8文字以上</span>
                </div>
                <input
                  id="register-password"
                  type="password"
                  name="password"
                  autoComplete="new-password"
                  aria-describedby="register-password-hint"
                  value={registerPassword}
                  onChange={(e) => setRegisterPassword(e.target.value)}
                  required
                  className={fieldClass}
                />
              </div>
              <div>
                <label htmlFor="register-role" className={labelClass}>アカウント種別</label>
                <div className="relative">
                  <select
                    id="register-role"
                    value={registerRole}
                    onChange={(e) => setRegisterRole(e.target.value as Role)}
                    className={`${fieldClass} appearance-none pr-10`}
                  >
                    <option value="ORGANIZER">主催者</option>
                    <option value="ATTENDEE">一般（受講者）</option>
                  </select>
                  <span aria-hidden="true" className="pointer-events-none absolute top-1/2 right-4 size-2 -translate-y-3/4 rotate-45 border-r-2 border-b-2 border-slate-500" />
                </div>
              </div>
              <button
                type="submit"
                disabled={loading}
                className={`${submitClass} mt-1 border-blue-700 bg-white text-blue-800 hover:bg-blue-50`}
              >
                {loading ? "登録中" : "新規登録"}
              </button>
            </form>

            <div className="border-t border-slate-100 px-5 py-1.5 text-center sm:px-6">
              <a href="#login-heading" className={sectionLinkClass}>登録後はログインへ</a>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
