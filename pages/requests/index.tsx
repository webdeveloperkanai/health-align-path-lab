import { useEffect } from 'react';
import { useRouter } from 'next/router';

export default function RequestsIndex() {
    const router = useRouter();

    useEffect(() => {
        router.replace('/requests/pending');
    }, [router]);

    return null;
}
