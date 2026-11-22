import { NavLink, useMatch, useNavigate, type NavLinkProps } from "react-router";

type User = {
  id: string;
  name: string;
  role: "ORGANIZER" | "ATTENDEE";
};

type HeaderProps = {
  user: User | null;
  onLogout: () => void;
};

const navItemClass =
  "inline-flex min-h-11 items-center justify-center whitespace-nowrap rounded-lg border px-2.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 sm:px-4";
const activeNavItemClass = "border-blue-200 bg-blue-50 text-blue-800";
const inactiveNavItemClass =
  "border-transparent text-slate-600 hover:bg-slate-100 hover:text-slate-950";

const navLinkClass: NavLinkProps["className"] = ({ isActive }) =>
  `${navItemClass} ${isActive ? activeNavItemClass : inactiveNavItemClass}`;

export default function Header({ user, onLogout }: HeaderProps) {
    const navigate = useNavigate();
    const organizerPage = useMatch("/organizer/*");
    const registrationsPage = useMatch("/course/:courseId/registrations");
    const isOrganizerPage = Boolean(organizerPage || registrationsPage);

    const clickHandler = () => {
        navigate('/organizer');
    }

  return (
    <header lang="ja" className="border-t-4 border-t-blue-700 border-b border-b-slate-200 bg-white text-slate-900">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 py-3 sm:py-4">
          <div className="flex items-center gap-2.5 sm:gap-3">
            <span aria-hidden="true" className="relative grid size-9 shrink-0 place-items-center rounded-xl bg-blue-700 sm:size-10">
              <span className="absolute h-4 w-1 rounded-full bg-white" />
              <span className="absolute h-1 w-4 rounded-full bg-white" />
            </span>
            <p className="text-base font-bold tracking-tight text-slate-950 sm:text-lg">
              救急講習管理アプリ
            </p>
          </div>
          {user ? (
            <div className="flex min-w-0 max-w-full items-center gap-2 sm:gap-3">
              <p className="min-w-0 max-w-36 truncate text-sm font-medium text-slate-700 sm:max-w-64" title={user.name}>
                {user.name}
              </p>
              <button
                type="button"
                onClick={onLogout}
                className="min-h-11 shrink-0 cursor-pointer rounded-lg border border-slate-300 px-3 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
              >
                ログアウト
              </button>
            </div>
          ) : (
            <p className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600 sm:px-3">
              <span aria-hidden="true" className="size-1.5 rounded-full bg-slate-500" />
              未ログイン
            </p>
          )}
        </div>
        <nav
          aria-label="メインナビゲーション"
          className={`gap-1 border-t border-slate-100 py-2 sm:gap-2 ${user?.role === "ORGANIZER" ? "grid grid-cols-2 min-[440px]:flex min-[440px]:flex-wrap" : "flex flex-wrap"}`}
        >
          <NavLink to="/" end className={navLinkClass}>講習一覧</NavLink>
          <NavLink to="/home" className={navLinkClass}>マイページ</NavLink>
          <NavLink to="/auth" className={navLinkClass}>新規登録・ログイン</NavLink>
          {user?.role === "ORGANIZER" && (
            <button
              type="button"
              onClick={clickHandler}
              aria-current={isOrganizerPage ? "true" : undefined}
              className={`${navItemClass} cursor-pointer ${isOrganizerPage ? activeNavItemClass : inactiveNavItemClass}`}
            >
              主催者専用画面
            </button>
          )}
        </nav>
      </div>
    </header>
  );
}
