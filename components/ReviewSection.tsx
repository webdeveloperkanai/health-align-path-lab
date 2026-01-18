import { useState } from 'react';
import { motion } from 'framer-motion';
import { Star, User, MessageSquare, Send } from 'lucide-react';

interface Review {
    id: number;
    user: string;
    rating: number;
    comment: string;
    date: string;
}

interface ReviewSectionProps {
    entityId: string | number;
    category: string;
    accentColor: string;
}

const MOCK_REVIEWS: Review[] = [
    {
        id: 1,
        user: "Sarah Jenkins",
        rating: 5,
        comment: "Excellent service and very professional. Highly recommended for everyone!",
        date: "2 days ago"
    },
    {
        id: 2,
        user: "Michael Chen",
        rating: 4,
        comment: "Very good experience. The atmosphere was calm and the staff was helpful.",
        date: "1 week ago"
    }
];

export default function ReviewSection({ entityId, category, accentColor }: ReviewSectionProps) {
    const [reviews] = useState<Review[]>(MOCK_REVIEWS);
    const [rating, setRating] = useState(0);
    const [hover, setHover] = useState(0);
    const [comment, setComment] = useState('');

    const textColor = accentColor.replace('bg-', 'text-');
    const borderAccent = accentColor.replace('bg-', 'border-');

    return (
        <section className="mt-16 pt-12 border-t border-gray-100 dark:border-gray-800">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
                <div>
                    <h3 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3 tracking-tight">
                        Experience & Feedback
                    </h3>
                    <div className="flex items-center gap-3 mt-3">
                        <div className="flex gap-0.5">
                            {[1, 2, 3, 4, 5].map((s) => (
                                <Star key={s} className="w-4 h-4 text-amber-400 fill-amber-400" />
                            ))}
                        </div>
                        <span className="text-sm font-semibold text-gray-400 dark:text-gray-500">4.8 based on 120+ patient visits</span>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
                {reviews.map((review) => (
                    <motion.div
                        key={review.id}
                        initial={{ opacity: 0, y: 10 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        className="bg-gray-50/50 dark:bg-gray-900/30 p-8 rounded-3xl border border-gray-100/50 dark:border-gray-800/50"
                    >
                        <div className="flex items-center justify-between mb-6">
                            <div className="flex items-center gap-4">
                                <div className={`w-12 h-12 rounded-2xl ${accentColor}/5 flex items-center justify-center border border-white dark:border-gray-800 shadow-sm`}>
                                    <User className={`w-6 h-6 ${textColor} opacity-70`} />
                                </div>
                                <div>
                                    <div className="text-sm font-bold text-gray-900 dark:text-white">{review.user}</div>
                                    <div className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider">{review.date}</div>
                                </div>
                            </div>
                            <div className="flex gap-0.5">
                                {[...Array(review.rating)].map((_, i) => (
                                    <Star key={i} className="w-3 h-3 text-amber-400 fill-amber-400" />
                                ))}
                            </div>
                        </div>
                        <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-medium">
                            "{review.comment}"
                        </p>
                    </motion.div>
                ))}
            </div>

            <div className="bg-white dark:bg-gray-900 p-10 rounded-[2.5rem] border border-gray-100 dark:border-gray-800 shadow-[0_32px_64px_-12px_rgba(0,0,0,0.03)]">
                <div className="max-w-xl">
                    <h4 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Leave a Review</h4>
                    <p className="text-sm text-gray-400 mb-8 font-medium">Your feedback helps others find the best care.</p>

                    <div className="space-y-8">
                        <div>
                            <div className="text-[10px] uppercase font-bold text-gray-400 mb-4 tracking-[0.2em]">Overall Rating</div>
                            <div className="flex gap-3">
                                {[1, 2, 3, 4, 5].map((star) => (
                                    <button
                                        key={star}
                                        onMouseEnter={() => setHover(star)}
                                        onMouseLeave={() => setHover(0)}
                                        onClick={() => setRating(star)}
                                        className="transition-all hover:scale-110 active:scale-95"
                                    >
                                        <Star
                                            className={`w-10 h-10 transition-colors ${(hover || rating) >= star
                                                ? 'text-amber-400 fill-amber-400'
                                                : 'text-gray-100 dark:text-gray-800'
                                                }`}
                                        />
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div>
                            <div className="text-[10px] uppercase font-bold text-gray-400 mb-4 tracking-[0.2em]">Your Comments</div>
                            <textarea
                                value={comment}
                                onChange={(e) => setComment(e.target.value)}
                                placeholder="Describe your experience with the specialist..."
                                className="w-full bg-gray-50 dark:bg-gray-950 border border-gray-100 dark:border-gray-800 rounded-2xl p-6 text-sm focus:ring-2 focus:ring-offset-2 focus:ring-blue-500/20 outline-none transition-all min-h-[140px] font-medium"
                            />
                        </div>

                        <button className={`${accentColor} text-white font-bold py-4 px-10 rounded-2xl flex items-center justify-center gap-3 hover:shadow-xl active:scale-95 transition-all w-full md:w-auto`}>
                            <Send className="w-5 h-5" />
                            Post Review
                        </button>
                    </div>
                </div>
            </div>
        </section>
    );
}
