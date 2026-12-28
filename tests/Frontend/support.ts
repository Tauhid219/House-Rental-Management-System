/** What usePage() returns in the tests. */
export const page = { url: '/dashboard', props: {} as Record<string, unknown> };

/** Signs in a staff member with these permissions, on the page with this address. */
export function signIn(permissions: string[], { role = 'manager', url = '/dashboard' } = {}) {
    page.url = url;
    page.props = {
        auth: { user: { id: 1, name: 'Rina', email: 'rina@example.com', role }, permissions },
        flash: {},
        errors: {},
    };
}
