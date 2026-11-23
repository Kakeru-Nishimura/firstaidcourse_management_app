import { expect, test, vi } from "vitest";
import { getCourses } from "../api/course";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import CoursesPage from "../pages/CoursesPage";

vi.mock('../api/course', () => ({
    getCourses: vi.fn(),
}));

test("講習一覧取得、画面表示", async () => {
    vi.mocked(getCourses).mockResolvedValue({
        data: [
            {
                id: "1",
                title: "普通救命講習",
                description: "心肺蘇生法を学びます",
                venue: "札幌市",
                startsAt: "2026-12-01T10:00:00.000Z",
                endsAt: "2026-12-01T12:00:00.000Z",
                registrationDeadline: "2026-11-30T10:00:00.000Z",
                capacity: 20,
                status: "PUBLISHED",
            },
            {
                id: "2",
                title: "上級救命講習",
                description: "応急手当を学びます",
                venue: "東京都",
                startsAt: "2026-12-10T10:00:00.000Z",
                endsAt: "2026-12-10T16:00:00.000Z",
                registrationDeadline: "2026-12-09T10:00:00.000Z",
                capacity: 15,
                status: "PUBLISHED",
            },
        ],
    });

    render(
        <MemoryRouter>
            <CoursesPage />
        </MemoryRouter>
    );

    expect(
        await screen.findByText("普通救命講習")
    ).toBeInTheDocument();
    
    expect(
        await screen.findByText("上級救命講習")
    ).toBeInTheDocument();

    expect(getCourses).toHaveBeenCalled();
});