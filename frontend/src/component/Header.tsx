import { Link, useNavigate } from "react-router";

type User = {
  id: string;
  name: string;
  role: "ORGANIZER" | "ATTENDEE";
};

type HeaderProps = {
    user: User | null,
    onLogout: () => void,
}

export default function Header({ user, onLogout }: HeaderProps) {
    const navigate = useNavigate();

    const clickHandler = () => {
        navigate('/organizer');
    }

  return (
    <>
      <header>
        <h1>救急講習管理アプリ</h1>
        <p>{user ? `${user.name}` : "未ログイン"}</p>
        {user && <button onClick={onLogout}>ログアウト</button>}
        {user?.role === "ORGANIZER" && <button onClick={clickHandler}>主催者専用画面</button>}
        <nav>
          <Link to="/">講習一覧</Link>
          <Link to="/home">Myページ</Link>
          <Link to="/auth">新規登録・ログイン</Link>
        </nav>
      </header>
    </>
  );
}
