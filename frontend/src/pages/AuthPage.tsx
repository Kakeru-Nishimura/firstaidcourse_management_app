import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router";
import { loginApi, registerApi } from "../api/auth";

type Role = "ORGANIZER" | "ATTENDEE";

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
    <>
      <div>
        <h2>ユーザー登録</h2>
        <div>
          <form method="POST" onSubmit={registerHandler}>
            <div>
              <label htmlFor="name">名前：</label>
              <input type="text" placeholder="名前" name="name" value={registerName} onChange={(e) => setRegisterName(e.target.value)} required />
            </div>
            <div>
                <label htmlFor="email">メールアドレス：</label>
                <input type="email" placeholder="メールアドレス" name="email" value={registerEmail} onChange={(e) => setRegisterEmail(e.target.value)} required />
            </div>
            <div>
                <label htmlFor="password">パスワード：</label>
                <input type="password" placeholder="パスワード" name="password" value={registerPassword} onChange={(e) => setRegisterPassword(e.target.value)} required />
            </div>
            <div>
                <label htmlFor="role">種類：</label>
                <select value={registerRole} onChange={(e) => setRegisterRole(e.target.value as Role)}>
                    <option value="ORGANIZER">主催者</option>
                    <option value="ATTENDEE">一般</option>
                </select>
            </div>
            <div>
                <button type="submit" disabled={loading}>
                    {loading ? "登録中" : "登録"}
                </button>
            </div>
          </form>
        </div>
        <div>
            {error && <p>{error}</p>}
        </div>
      </div>
      <div>
        <h2>ログイン</h2>
        <div>
            <form method="POST" onSubmit={loginHandler}>
                <div>
                    <label htmlFor="email">メールアドレス：</label>
                    <input type="email" name="email" placeholder="メールアドレス" value={loginEmail} onChange={(e) => setLoginEmail(e.target.value)} required />
                </div>
                <div>
                    <label htmlFor="password">パスワード：</label>
                    <input type="password" name="password" placeholder="パスワード" value={loginPassword} onChange={(e) => setLoginPassword(e.target.value)} required />
                </div>
                <div>
                    <button type="submit" disabled={loading}>
                        {loading ? "ログイン中・・・" : "ログイン"}
                    </button>
                </div>
            </form>
            <div>
                {error && <p>{error}</p>}
            </div>
        </div>
      </div>
    </>
  );
}
