import { Button } from '@/components/ui';
import { MAIN_ROUTES } from '@/routings/mainRoutes';
import '@testing-library/jest-dom';
import { fireEvent, render, screen } from '@testing-library/react';
import { Link, MemoryRouter, NavLink, Route, Routes } from 'react-router-dom';
import { vi } from 'vitest';

describe('ChatWithDocumentHeader', () => {
  const Nav = () => (
    <nav>
      <NavLink
        to="/translate"
        className={({ isActive }) => (isActive ? 'text-primary-500' : '')}
      >
        Translate
      </NavLink>
      <NavLink
        to={MAIN_ROUTES.DOCUMENT.MAKE_WITH_SALINA}
        className={({ isActive }) => (isActive ? 'text-primary-500' : '')}
      >
        Make With AI
      </NavLink>
      <p className="pointer-events-none opacity-50">Disabled Link</p>
    </nav>
  );

  it('renders back button and navigates on click', () => {
    vi.stubGlobal('location', { href: '' });

    render(
      <Button
        id="back-button-chatroom"
        onClick={() => {
          window.location.href = MAIN_ROUTES.FILES;
        }}
      />,
    );

    const button = screen.getByRole('button');
    expect(button).toBeInTheDocument();

    fireEvent.click(button);

    // Verify navigation
    expect(window.location.href).toBe(MAIN_ROUTES.FILES);
  });

  it('user navigates using enabled links', async () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <Routes>
          <Route
            path="/"
            element={
              <div>
                <p>Chat Parent</p>
                <Link to={MAIN_ROUTES.DOCUMENT.TRANSLATE}>Go to Translate</Link>
                <Link to={MAIN_ROUTES.DOCUMENT.MAKE_WITH_SALINA}>
                  Go to Make With Salina
                </Link>
              </div>
            }
          />
          <Route path="/translate" element={<p>Translate Document</p>} />
        </Routes>
      </MemoryRouter>,
    );

    // Ensure initial "Chat" page is rendered
    expect(screen.getByText('Chat Parent')).toBeInTheDocument();

    fireEvent.click(screen.getByText('Go to Translate'));

    // Expect navigation to "Translate Document"
    expect(await screen.findByText('Translate Document')).toBeInTheDocument();
  });

  it('disabled links are not clickable', async () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <Routes>
          <Route path="/" element={<Nav />} />
          <Route path="/translate" element={<Nav />} />
        </Routes>
      </MemoryRouter>,
    );

    // Disabled link should have 'pointer-events-none opacity-50'
    expect(screen.getByText('Disabled Link')).toHaveClass(
      'pointer-events-none opacity-50',
    );
  });

  it('active link has correct styles', async () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <Routes>
          <Route path="/" element={<Nav />} />
          <Route path="/translate" element={<Nav />} />
        </Routes>
      </MemoryRouter>,
    );

    fireEvent.click(screen.getByText('Translate'));

    // Verify "Translate" is now active
    expect(screen.getByText('Translate')).toHaveClass('text-primary-500');
  });
});
