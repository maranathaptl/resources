import { fail, redirect } from '@sveltejs/kit';
import { auth } from '#lib/auth.ts';
import type { Actions } from './$types';

const ADMIN_EMAIL = 'music@maranathaptl.org';

export const actions: Actions = {
	signIn: async ({ request }) => {
		const formData = await request.formData();
		const password = formData.get('password');

		if (typeof password !== 'string' || !password) {
			return fail(400, {
				message: 'Enter your password to sign in.'
			});
		}

		try {
			await auth.api.signInEmail({
				body: { email: ADMIN_EMAIL, password, callbackURL: '/admin' },
				headers: request.headers
			});
		} catch {
			return fail(400, {
				message: 'We couldn’t sign you in. Check your password and try again.'
			});
		}

		redirect(303, '/admin');
	}
};