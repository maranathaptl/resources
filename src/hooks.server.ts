import { redirect } from '@sveltejs/kit';
import type { Handle } from '@sveltejs/kit/hooks';
import { building } from '$app/env';
import { auth } from '#lib/auth.ts';
import { svelteKitHandler } from 'better-auth/svelte-kit';

const requiresAdminSession = (pathname: string) => {
	const normalizedPathname = pathname.replace(/\/+$/, '') || '/';

	return (
		(normalizedPathname === '/admin' || normalizedPathname.startsWith('/admin/')) &&
		normalizedPathname !== '/admin/login'
	);
};

const handleBetterAuth: Handle = async ({ event, resolve }) => {
	const session = await auth.api.getSession({ headers: event.request.headers });

	if (session) {
		event.locals.session = session.session;
		event.locals.user = session.user;
	}

	if (!session && requiresAdminSession(event.url.pathname)) {
		redirect(303, '/admin/login');
	}

	return svelteKitHandler({ event, resolve, auth, building });
};

export const handle: Handle = handleBetterAuth;
