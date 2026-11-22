import { expect, test } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import Header from '../component/Header';

test("ORGANIZERならボタン表示される", () => {
    const user = {
        id: "1",
        name: "test",
        role: "ORGANIZER" as const,
    };

    render(
        <MemoryRouter>
            <Header user={user} onLogout={() => {}} />
        </MemoryRouter>
    );

    expect(screen.getByRole("button", {
        name: "主催者専用画面",
    })
    ).toBeInTheDocument();
});

test("ATTENDEEならボタン表示されない", () => {
    const user = {
        id: "2",
        name: "TEST",
        role: "ATTENDEE" as const,
    };

    render(
        <MemoryRouter>
            <Header user={user} onLogout={() => {}} />
        </MemoryRouter>
    );

    expect(screen.queryByRole("button", {
        name: "主催者専用画面",
    })
    ).not.toBeInTheDocument();
});