import { expect, test, vi } from "vitest";
import { loginApi } from "../api/auth";
import { render, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { screen, waitFor } from "@testing-library/dom";
import { MemoryRouter, Route, Routes } from "react-router";
import AuthPage from "../pages/AuthPage";

// loginApiをモックに書き換え
vi.mock("../api/auth.ts", () => ({
  loginApi: vi.fn(),
}));

test("login成功後、画面推移", async () => {
  // login成功
  vi.mocked(loginApi).mockResolvedValue({
    data: {
      id: "3",
      name: "test",
      role: "ATTENDEE",
    },
  });

  // 入力とかクリックとか画面でのユーザー操作のセットアップ
  const user = userEvent.setup();

  render(
    <MemoryRouter initialEntries={["/auth"]}>
      <Routes>
        <Route path="/auth" element={<AuthPage />} />
        <Route path="/" element={<h1>講習一覧</h1>} />
      </Routes>
    </MemoryRouter>,
  );

  // form毎のlabelの名前取得
  const loginForm = screen.getByRole("form", {
    name: "loginForm",
  });

  // withinで上で取得したlabel毎の名前に当てはまるformに対して操作。
  // labelメールアドレスに入力
  await user.type(
    within(loginForm).getByLabelText("メールアドレス"),
    "test@example.com",
  );

  // labelパスワードに対して入力
  await user.type(
    within(loginForm).getByLabelText("パスワード"),
    "password123",
  );

  // buttonログインをクリック
  await user.click(within(loginForm).getByRole("button", { name: "ログイン" }));

  // 正常にAPI通信できたか確認
  await waitFor(() => {
    expect(loginApi).toHaveBeenCalledWith("test@example.com", "password123");
  });

  // API通信成功後、画面推移は正しいか
  expect(
    await screen.findByRole("heading", {
      name: "講習一覧",
    }),
  ).toBeInTheDocument();
});

test("login失敗、エラーメッセージ表示", async () => {
  // API通信失敗
  vi.mocked(loginApi).mockRejectedValue(new Error("ログインに失敗しました"));

  const user = userEvent.setup();

  render(
    <MemoryRouter>
        <AuthPage /> 
    </MemoryRouter>
  );

  const loginForm = screen.getByRole("form", {
    name: "loginForm",
  });

  await user.type(
    within(loginForm).getByLabelText("メールアドレス"),
    "test999@example.com"
  );

  await user.type(
    within(loginForm).getByLabelText("パスワード"),
    "password999"
  );

  await user.click(
    within(loginForm).getByRole("button", {
        name: "ログイン"
    })
  );

  expect(
    await screen.findByText("ログインに失敗しました")
  ).toBeInTheDocument();
});
