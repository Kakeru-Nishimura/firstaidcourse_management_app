import { expect, test, vi } from "vitest";
import { createCourse } from "../api/organizer";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router";
import NewCoursePage from "../pages/NewCoursePage";
import userEvent from "@testing-library/user-event";

vi.mock("../api/organizer", () => ({
  createCourse: vi.fn(),
}));

test("新規講習作成form入力、API呼び出し", async () => {
  vi.mocked(createCourse).mockResolvedValue({
    data: {
      id: "7",
      title: "test講習",
      description: "AED、心臓マッサージ",
      venue: "消防署2階",
      startsAt: "2030-12-01T10:00:00.000Z",
      endsAt: "2030-12-01T12:00:00.000Z",
      registrationDeadline: "2030-11-30T10:00:00.000Z",
      capacity: 20,
    },
  });

  const user = userEvent.setup();

  render(
    <MemoryRouter>
      <NewCoursePage />
    </MemoryRouter>,
  );

  await user.type(screen.getByLabelText("講習名"), "test講習");

  await user.type(screen.getByLabelText("講習の説明"), "AED、心臓マッサージ");

  await user.type(screen.getByLabelText("会場"), "消防署2階");

  fireEvent.change(screen.getByLabelText("開始日時"), {
    target: { value: "2030-12-01T10:00" },
  });

  fireEvent.change(screen.getByLabelText("終了日時"), {
    target: { value: "2030-12-01T12:00" },
  });

  fireEvent.change(screen.getByLabelText("申込締切"), {
    target: { value: "2030-11-30T12:00" },
  });

  await user.type(screen.getByLabelText("定員"), "20");

  await user.click(screen.getByRole("button", { name: "下書きを作成" }));

  expect(createCourse).toHaveBeenCalled();
});

test("新規講習作成成功後、/organizerへ画面推移", async () => {
  vi.mocked(createCourse).mockResolvedValue({
    data: {
      id: "8",
      title: "test8講習",
      description: "AED、心臓マッサージ",
      venue: "消防署2階",
      startsAt: "2030-12-01T10:00:00.000Z",
      endsAt: "2030-12-01T12:00:00.000Z",
      registrationDeadline: "2030-11-30T10:00:00.000Z",
      capacity: 20,
    },
  });

  const user = userEvent.setup();

  render(
    <MemoryRouter initialEntries={["/organizer/new"]}>
      <Routes>
        <Route path="/organizer/new" element={<NewCoursePage />} />
        <Route path="/organizer" element={<h1>主催者専用管理画面</h1>} />
      </Routes>
    </MemoryRouter>
  );

  await user.type(screen.getByLabelText("講習名"), "test8講習");

  await user.type(screen.getByLabelText("講習の説明"), "AED、心臓マッサージ");

  await user.type(screen.getByLabelText("会場"), "消防署2階");

  fireEvent.change(screen.getByLabelText("開始日時"), {
    target: { value: "2030-12-01T10:00" },
  });

  fireEvent.change(screen.getByLabelText("終了日時"), {
    target: { value: "2030-12-01T12:00" },
  });

  fireEvent.change(screen.getByLabelText("申込締切"), {
    target: { value: "2030-11-30T12:00" },
  });

  await user.type(screen.getByLabelText("定員"), "20");

  await user.click(screen.getByRole("button", { name: "下書きを作成" }));

  expect(createCourse).toHaveBeenCalled();
  expect(
    await screen.findByRole("heading", {
        name: "主催者専用管理画面",
    })
  ).toBeInTheDocument();
});

test("新規講習作成失敗後、エラーメッセージ表示", async () => {
  vi.mocked(createCourse).mockRejectedValue(
    new Error("新規講習の作成に失敗しました")
  );

  const user = userEvent.setup();

  render(
    <MemoryRouter>
      <NewCoursePage />
    </MemoryRouter>,
  );

  await user.type(screen.getByLabelText("講習名"), "test講習");

  await user.type(screen.getByLabelText("講習の説明"), "AED、心臓マッサージ");

  await user.type(screen.getByLabelText("会場"), "消防署2階");

  fireEvent.change(screen.getByLabelText("開始日時"), {
    target: { value: "2030-12-01T10:00" },
  });

  fireEvent.change(screen.getByLabelText("終了日時"), {
    target: { value: "2030-12-01T12:00" },
  });

  fireEvent.change(screen.getByLabelText("申込締切"), {
    target: { value: "2030-11-30T12:00" },
  });

  await user.type(screen.getByLabelText("定員"), "20");

  await user.click(screen.getByRole("button", { name: "下書きを作成" }));

  expect(
    await screen.findByText("新規講習の作成に失敗しました")
  ).toBeInTheDocument();
});