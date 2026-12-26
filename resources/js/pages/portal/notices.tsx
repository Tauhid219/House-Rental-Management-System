import PortalLayout from '@/layouts/portal-layout';
import { fullDate } from '@/lib/bangla';

interface NoticeItem {
    id: number;
    title: string;
    body: string;
    date: string;
    personal: boolean;
    unread: boolean;
}

export default function PortalNotices({ notices }: { notices: NoticeItem[] }) {
    return (
        <PortalLayout title="নোটিশ">
            <h1 className="mb-4 text-2xl font-bold">নোটিশ</h1>
            {notices.length === 0 && <p className="text-slate-600 dark:text-slate-300">এখনো কোনো নোটিশ নেই।</p>}
            <div className="space-y-4">
                {notices.map((notice) => (
                    <article key={notice.id} className="rounded-lg bg-white p-4 dark:bg-slate-900">
                        <div className="flex items-start justify-between gap-3">
                            <h2 className="min-w-0 text-lg font-bold break-words">{notice.title}</h2>
                            {notice.unread && (
                                <span className="mt-1 shrink-0 rounded bg-rose-600 px-2 py-0.5 text-xs font-bold text-white">নতুন</span>
                            )}
                        </div>
                        <p className="text-sm text-slate-600 dark:text-slate-300">
                            {fullDate(notice.date)}
                            {notice.personal && ', শুধু আপনার জন্য'}
                        </p>
                        <p className="mt-3 break-words whitespace-pre-line">{notice.body}</p>
                    </article>
                ))}
            </div>
        </PortalLayout>
    );
}
