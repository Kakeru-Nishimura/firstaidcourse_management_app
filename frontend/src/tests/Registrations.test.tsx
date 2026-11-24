import { expect, test, vi } from "vitest";
import { getRegistrations } from "../api/organizer";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router";
import RegistrationsPage from "../pages/RegistrationsPage";

vi.mock('../api/organizer', () => ({
    getRegistrations: vi.fn(),
}));

test("申し込み一覧取得API呼ぶ、画面表示", async () => {
    vi.mocked(getRegistrations).mockResolvedValue({
        data: [
            {
                id: "5",
                status: "CONFIRMED",
                confirmedAt: "2030-12-10T16:00:00.000Z",
                user: {
                    name: "test5",
                    email: "test5@example.com",
                },
            },
            {
                id: "6",
                status: "CANCELLED",
                confirmedAt: "2030-12-11T16:00:00.000Z",
                user: {
                    name: "test6",
                    email: "test6@example.com",
                },
            },
        ],
    });

    render(
        <MemoryRouter initialEntries={["/course/1/registrations"]}>
            <Routes>
                <Route path="/course/:courseId/registrations" element={<RegistrationsPage />} />
            </Routes>
        </MemoryRouter>
    );

    expect(
        await screen.findByText("test5")
    ).toBeInTheDocument();

    expect(
        await screen.findByText("test6")
    ).toBeInTheDocument();

    expect(getRegistrations).toHaveBeenCalled();
});