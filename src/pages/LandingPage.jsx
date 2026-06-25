import { Link } from 'react-router-dom';
import PublicNavbar from '../components/PublicNavbar.jsx';
import Footer from '../components/Footer.jsx';
import BlogCard from '../components/BlogCard.jsx';
import { getPosts } from '../utils/storage.js';
import { getSession } from '../utils/auth.js';

const features = [
  {
    icon: '✍️',
    title: 'Write & Publish',
    description:
      'Create beautiful blog posts with our simple editor. Share your thoughts with the world in seconds.',
  },
  {
    icon: '🔒',
    title: 'Role-Based Access',
    description:
      'Admins manage all content and users. Authors control their own posts. Secure and simple.',
  },
  {
    icon: '⚡',
    title: 'Instant & Local',
    description:
      'No backend needed. All data is stored locally in your browser for a fast, seamless experience.',
  },
];

/**
 * Public landing page component at route `/`.
 * Features hero section, feature cards, latest posts preview, PublicNavbar, and Footer.
 * @returns {JSX.Element}
 */
function LandingPage() {
  const session = getSession();
  const allPosts = getPosts();
  const latestPosts = allPosts
    .slice()
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 3);

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <PublicNavbar />

      {/* Hero Section */}
      <section className="bg-gradient-writespace text-white py-20 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-4xl sm:text-5xl font-bold mb-4">
            Welcome to WriteSpace
          </h1>
          <p className="text-lg sm:text-xl text-white/90 mb-8 max-w-2xl mx-auto">
            A modern blogging platform where ideas come to life. Write, share,
            and discover stories that matter.
          </p>
          <div className="flex items-center justify-center gap-4 flex-wrap">
            {session ? (
              <>
                <Link
                  to="/blogs"
                  className="inline-block bg-white text-violet-700 font-semibold px-6 py-3 rounded-lg shadow-sm hover:bg-gray-100 transition-colors"
                >
                  Browse Blogs
                </Link>
                <Link
                  to="/write"
                  className="inline-block bg-white/20 text-white font-semibold px-6 py-3 rounded-lg border border-white/30 hover:bg-white/30 transition-colors"
                >
                  Start Writing
                </Link>
              </>
            ) : (
              <>
                <Link
                  to="/register"
                  className="inline-block bg-white text-violet-700 font-semibold px-6 py-3 rounded-lg shadow-sm hover:bg-gray-100 transition-colors"
                >
                  Get Started
                </Link>
                <Link
                  to="/login"
                  className="inline-block bg-white/20 text-white font-semibold px-6 py-3 rounded-lg border border-white/30 hover:bg-white/30 transition-colors"
                >
                  Sign In
                </Link>
              </>
            )}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 px-4">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 text-center mb-10">
            Why WriteSpace?
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature) => (
              <div
                key={feature.title}
                className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 text-center transition-shadow hover:shadow-md"
              >
                <div className="text-4xl mb-4" aria-hidden="true">
                  {feature.icon}
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">
                  {feature.title}
                </h3>
                <p className="text-sm text-gray-600">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Latest Posts Section */}
      <section className="py-16 px-4 bg-white border-t border-gray-200 flex-1">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 text-center mb-10">
            Latest Posts
          </h2>
          {latestPosts.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {latestPosts.map((post) => (
                <BlogCard key={post.id} post={post} session={session} />
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-gray-500 text-lg mb-4">
                No posts yet. Be the first to write something!
              </p>
              <Link
                to={session ? '/write' : '/register'}
                className="inline-block bg-gradient-writespace text-white font-semibold px-6 py-3 rounded-lg shadow-sm hover:opacity-90 transition-opacity"
              >
                {session ? 'Write a Post' : 'Join WriteSpace'}
              </Link>
            </div>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
}

export { LandingPage };
export default LandingPage;