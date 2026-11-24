import { expect, test, vi } from "vitest";
import { meApi } from "../api/auth";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import App from "../App";

vi.mock('../api/auth', () => ({
    meApi: vi.fn(),
}));

test("ORGANIZER権限なければ/organizerに進めない", async () => {
    const user = {
        id: "4",
        name: "test",
        role: "ATTENDEE" as const,
    };

    vi.mocked(meApi).mockResolvedValue({
        data: user,
    });

    render(
        <MemoryRouter initialEntries={["/organizer"]}>
            <App />
        </MemoryRouter>
    );

    expect(
        screen.queryByRole("heading", {
            name: "主催者用管理画面"
        }),
    ).not.toBeInTheDocument();
});