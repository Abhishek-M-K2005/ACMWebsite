import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar, User, ArrowRight, X, PenLine, Copy, Check } from 'lucide-react';
import Hero from '../ui/Hero';
import CreateBlogModal from './CreateBlogModal';
import { api } from '../../services/api';
import { handleImageError } from '../../lib/utils';

const localBlogs = [
    {
        id: "mock-1",
        title: "Building Scalable Systems for Innovision 2026",
        author: "Sanganitra Team",
        date: "September 5, 2026",
        excerpt: "A deep dive into how our backend team utilized Node.js and Redis to handle a 500% spike in traffic during the Innovision registration weekend without dropping a single request.",
        image: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?q=80&w=1000&auto=format&fit=crop",
        content: "A deep dive into how our backend team utilized Node.js and Redis to handle a 500% spike in traffic during the Innovision registration weekend without dropping a single request. By implementing efficient caching layers and connection pooling, the architecture maintained sub-50ms response times even during peak surges."
    },
    {
        id: "mock-2",
        title: "The Ultimate Guide to Open Source Contributions",
        author: "Vidyut SIG",
        date: "August 22, 2026",
        excerpt: "Overwhelmed by massive codebases? We break down the exact step-by-step process our first-year members used to get their first PRs merged into major projects like React and Vite.",
        image: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?q=80&w=1000&auto=format&fit=crop",
        content: "Overwhelmed by massive codebases? We break down the exact step-by-step process our first-year members used to get their first PRs merged into major projects like React and Vite. Starting from good first issues, mastering git workflows, to writing clean documentation and engaging with maintainers."
    },
    {
        id: "mock-3",
        title: "Mastering Dynamic Programming for ICPC",
        author: "Kaaryavarta Competitive Team",
        date: "July 14, 2026",
        excerpt: "Dynamic programming doesn't have to be scary. Here are the 5 core patterns you need to recognize to solve 90% of medium-to-hard DP problems in competitive programming.",
        image: "https://images.unsplash.com/photo-1516259762381-22954d7d3ad2?q=80&w=1000&auto=format&fit=crop",
        content: "Dynamic programming doesn't have to be scary. Here are the 5 core patterns you need to recognize to solve 90% of medium-to-hard DP problems in competitive programming: 0/1 Knapsack, Longest Common Subsequence, Matrix Chain Multiplication, Tree DP, and Bitmask DP."
    }
];

export default function AcmNitkBlogPage() {
    const [blogs, setBlogs] = useState(localBlogs);
    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [searchParams, setSearchParams] = useSearchParams();
    const [copiedPostId, setCopiedPostId] = useState(null);

    const currentUser = api.getCurrentUser();
    const canWrite = currentUser && (currentUser.can_write_blog || currentUser.is_core || currentUser.is_webmaster || currentUser.core_position);

    const loadLiveBlogs = async () => {
        const data = await api.getBlogs();
        if (data && data.length > 0) {
            const formatted = data.map(b => ({
                id: b.id,
                title: b.title,
                author: b.author?.name || b.writer_name || "ACM Team",
                date: b.published_at ? new Date(b.published_at).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }) : "Recent",
                excerpt: b.subtitle || (b.content ? b.content.slice(0, 160) + '...' : "Explore this write-up by our student chapter members."),
                image: b.cover_image_url || "https://images.unsplash.com/photo-1555066931-4365d14bab8c?q=80&w=1000&auto=format&fit=crop",
                content: b.content || b.subtitle || ""
            }));
            setBlogs(formatted);
        }
    };

    useEffect(() => {
        Promise.resolve().then(() => loadLiveBlogs());
    }, []);

    const openPost = (post) => {
        setSearchParams({ post: String(post.id) });
    };

    const closePost = () => {
        setSearchParams({}, { replace: true });
    };

    const copyPostLink = async (post) => {
        const url = new URL(window.location.href);
        url.searchParams.set('post', String(post.id));
        try {
            await navigator.clipboard.writeText(url.toString());
            setCopiedPostId(String(post.id));
            window.setTimeout(() => setCopiedPostId(null), 1800);
        } catch {
            window.prompt('Copy this article link:', url.toString());
        }
    };

    const activePost = blogs.find((post) => String(post.id) === searchParams.get('post')) || null;

    useEffect(() => {
        if (!activePost) return undefined;
        const onKeyDown = (e) => {
            if (e.key === 'Escape') {
                setSearchParams({}, { replace: true });
            }
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [activePost, setSearchParams]);

    return (
        <main id="main-content" tabIndex={-1} className="flex-grow w-full min-w-0 focus:outline-none">
            <Hero>
                <span className="text-[clamp(1.25rem,1rem+1.4vw,2.25rem)] font-semibold text-brand-navy dark:text-white mb-2 transition-colors duration-300">
                    Inside
                </span>
                <span className="text-[clamp(2.5rem,1.8rem+4vw,6rem)] font-black text-brand-blue drop-shadow-[0_0_30px_rgba(108,180,238,0.3)] dark:drop-shadow-[0_0_30px_rgba(108,180,238,0.6)]">
                    ACM NITK
                </span>
            </Hero>

            <section className="relative w-full pb-24 sm:pb-32 px-4 sm:px-6 md:px-12 lg:px-24 bg-white text-brand-navy dark:bg-black dark:text-white transition-colors duration-300">
                <div className="max-w-4xl mx-auto relative z-10 flex flex-col gap-8 sm:gap-12">

                    {/* Webmaster / Core Member Action Bar */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-black/10 dark:border-white/10 pb-6">
                        <div className="min-w-0">
                            <h2 className="text-xl sm:text-2xl font-bold text-brand-navy dark:text-white">Chapter Articles &amp; Insights</h2>
                            <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">Written by our SIG leads, Webmaster, and Core members</p>
                        </div>
                        {canWrite && (
                            <button
                                type="button"
                                onClick={() => setIsCreateOpen(true)}
                                className="min-h-11 w-full sm:w-auto justify-center px-5 py-2.5 rounded-full bg-brand-blue text-brand-navy text-xs font-bold uppercase tracking-wider hover:opacity-90 transition-all flex items-center gap-2 shadow-lg shadow-brand-blue/20 shrink-0"
                            >
                                <PenLine aria-hidden="true" className="w-4 h-4" /> Write Article
                            </button>
                        )}
                    </div>

                    {blogs.map((post, idx) => (
                        <motion.article
                            key={post.id}
                            initial={{ opacity: 0, y: 24 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, margin: "-50px" }}
                            transition={{ delay: idx * 0.08, duration: 0.6 }}
                            className="group flex flex-col md:flex-row gap-6 md:gap-8 items-stretch md:items-center p-5 sm:p-6 md:p-8 rounded-3xl border border-black/10 dark:border-white/10 bg-black/[0.02] dark:bg-white/[0.02] backdrop-blur-sm hover:bg-black/[0.04] dark:hover:bg-white/[0.04] transition-colors duration-500 shadow-sm min-w-0"
                        >
                            {/* Thumbnail */}
                            <div className="w-full md:w-1/3 aspect-[16/10] md:aspect-[4/3] rounded-2xl overflow-hidden shrink-0 bg-black/10">
                                <img
                                    src={post.image}
                                    onError={handleImageError}
                                    alt={post.title}
                                    loading="lazy"
                                    decoding="async"
                                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                                />
                            </div>

                            {/* Content */}
                            <div className="flex flex-col justify-center flex-grow min-w-0">
                                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-medium text-gray-500 dark:text-gray-400 mb-3 sm:mb-4">
                                    <div className="flex items-center gap-1.5">
                                        <User aria-hidden="true" className="w-3.5 h-3.5 text-brand-blue shrink-0" />
                                        <span>{post.author}</span>
                                    </div>
                                    <div className="flex items-center gap-1.5">
                                        <Calendar aria-hidden="true" className="w-3.5 h-3.5 text-brand-blue shrink-0" />
                                        <span>{post.date}</span>
                                    </div>
                                </div>

                                <h3 className="text-xl sm:text-2xl font-bold text-brand-navy dark:text-white mb-3 group-hover:text-brand-blue transition-colors duration-300">
                                    {post.title}
                                </h3>

                                <p className="text-gray-600 dark:text-gray-400 text-sm leading-relaxed mb-5 sm:mb-6">
                                    {post.excerpt}
                                </p>

                                <div className="flex flex-wrap items-center gap-4 sm:gap-5">
                                    <button
                                        type="button"
                                        onClick={() => openPost(post)}
                                        className="flex min-h-11 items-center gap-2 text-xs font-bold tracking-widest text-brand-blue uppercase w-fit hover:text-indigo-400 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue"
                                    >
                                        Read Article <ArrowRight aria-hidden="true" className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => copyPostLink(post)}
                                        aria-label={copiedPostId === String(post.id) ? `Link copied for ${post.title}` : `Copy link to ${post.title}`}
                                        className="inline-flex min-h-11 items-center gap-2 text-xs font-bold tracking-widest text-gray-500 uppercase transition-colors hover:text-brand-blue focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue dark:text-gray-400"
                                    >
                                        {copiedPostId === String(post.id) ? <Check aria-hidden="true" className="h-4 w-4 text-emerald-500" /> : <Copy aria-hidden="true" className="h-4 w-4" />}
                                        {copiedPostId === String(post.id) ? 'Copied' : 'Copy link'}
                                    </button>
                                </div>
                            </div>
                        </motion.article>
                    ))}

                </div>
            </section>

            {/* Reading Modal */}
            <AnimatePresence>
                {activePost && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={closePost}
                            className="absolute inset-0 bg-brand-navy/60 dark:bg-black/80 backdrop-blur-sm"
                        />
                        <motion.div
                            role="dialog"
                            aria-modal="true"
                            aria-labelledby="blog-article-dialog-title"
                            initial={{ opacity: 0, scale: 0.95, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 20 }}
                            className="relative w-full max-w-3xl bg-white dark:bg-[#111] rounded-3xl shadow-2xl p-5 sm:p-8 md:p-10 border border-black/10 dark:border-white/10 z-10 max-h-[90dvh] overflow-y-auto overscroll-contain"
                        >
                            <button
                                type="button"
                                aria-label="Close article"
                                onClick={closePost}
                                className="absolute right-4 top-4 min-h-11 min-w-11 flex items-center justify-center rounded-full p-2 text-gray-500 hover:bg-black/5 dark:hover:bg-white/10 hover:text-brand-navy focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-blue dark:hover:text-white sm:right-6 sm:top-6"
                            >
                                <X aria-hidden="true" className="w-5 h-5" />
                            </button>

                            <div className="w-full aspect-[16/9] max-h-64 rounded-2xl overflow-hidden mb-6 sm:mb-8">
                                <img
                                    src={activePost.image}
                                    onError={handleImageError}
                                    alt={activePost.title}
                                    className="w-full h-full object-cover"
                                />
                            </div>

                            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-medium text-gray-500 dark:text-gray-400 mb-4">
                                <div className="flex items-center gap-1.5">
                                    <User aria-hidden="true" className="w-4 h-4 text-brand-blue" />
                                    <span>{activePost.author}</span>
                                </div>
                                <div className="flex items-center gap-1.5">
                                    <Calendar aria-hidden="true" className="w-4 h-4 text-brand-blue" />
                                    <span>{activePost.date}</span>
                                </div>
                            </div>

                            <h2 id="blog-article-dialog-title" className="text-2xl sm:text-3xl md:text-4xl font-black text-brand-navy dark:text-white mb-6">
                                {activePost.title}
                            </h2>

                            <button
                                type="button"
                                onClick={() => copyPostLink(activePost)}
                                className="mb-6 inline-flex min-h-11 items-center gap-2 rounded-full border border-brand-blue/25 bg-brand-blue/5 px-4 text-xs font-bold uppercase tracking-wide text-brand-blue transition-colors hover:bg-brand-blue/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue"
                            >
                                {copiedPostId === String(activePost.id) ? <Check aria-hidden="true" className="h-4 w-4" /> : <Copy aria-hidden="true" className="h-4 w-4" />}
                                {copiedPostId === String(activePost.id) ? 'Link copied' : 'Copy article link'}
                            </button>

                            <div className="prose dark:prose-invert max-w-[65ch] text-gray-700 dark:text-gray-300 leading-relaxed space-y-4">
                                <p className="text-base sm:text-lg font-medium text-brand-blue/90">
                                    {activePost.excerpt}
                                </p>
                                <div className="whitespace-pre-line text-sm sm:text-base">
                                    {activePost.content}
                                </div>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* Authoring Modal for Core / Webmasters */}
            <CreateBlogModal
                isOpen={isCreateOpen}
                onClose={() => setIsCreateOpen(false)}
                onBlogCreated={() => loadLiveBlogs()}
            />
        </main>
    );
}
