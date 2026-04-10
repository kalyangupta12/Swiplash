import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server';

const isAdminRoute = createRouteMatcher(['/admin(.*)']);
const isProtectedRoute = createRouteMatcher(['/bookmarks(.*)', '/profile(.*)']);

// Admin routes are auth-gated here; the API enforces the ADMIN role on every
// sensitive endpoint. To additionally guard the UI, set up a Clerk custom
// session-token claim ({ "metadata": "{{user.public_metadata}}" }) and check
// sessionClaims.metadata.role === 'admin' here.
export default clerkMiddleware(async (auth, req) => {
  if (isAdminRoute(req) || isProtectedRoute(req)) {
    await auth.protect();
  }
});

export const config = {
  matcher: ['/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)','/(api|trpc)(.*)'],
};
