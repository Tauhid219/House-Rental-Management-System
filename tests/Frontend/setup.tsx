import { cleanup } from '@testing-library/react';
import { afterEach, beforeEach, vi } from 'vitest';
import { page, signIn } from './support';

// The real forms and links are used. Only what needs a running Inertia app is replaced.
vi.mock('@inertiajs/react', async (original) => ({
    ...(await original<typeof import('@inertiajs/react')>()),
    Head: () => null,
    usePage: () => page,
}));

window.matchMedia ??= (query) =>
    ({ matches: false, media: query, addEventListener: () => undefined, removeEventListener: () => undefined }) as unknown as MediaQueryList;

beforeEach(() => signIn([]));

afterEach(() => {
    cleanup();
    localStorage.clear();
    sessionStorage.clear();
});
