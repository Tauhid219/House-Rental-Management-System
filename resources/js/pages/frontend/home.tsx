import { type FlatType } from '@/components/flat-card';
import Amenities from '@/components/home/amenities';
import ContactSection from '@/components/home/contact-section';
import FlatsShowcase from '@/components/home/flats-showcase';
import Gallery from '@/components/home/gallery';
import Hero from '@/components/home/hero';
import HowItWorks from '@/components/home/how-it-works';
import { type HomeStats } from '@/components/home/stats';
import StatsStrip from '@/components/home/stats-strip';
import Testimonials from '@/components/home/testimonials';
import TourBookingModal from '@/components/tour-booking-modal';
import FrontendLayout from '@/layouts/frontend-layout';
import { building } from '@/lib/building';
import { Head } from '@inertiajs/react';
import { useState } from 'react';

interface Props {
    flats: FlatType[];
    stats: HomeStats;
}

export default function Home({ flats, stats }: Props) {
    const [selectedFlat, setSelectedFlat] = useState<FlatType | null>(null);
    const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);

    const handleOpenBooking = (flat: FlatType) => {
        setSelectedFlat(flat);
        setIsBookingModalOpen(true);
    };

    return (
        <FrontendLayout>
            <Head title={`Luxury Residential Apartments & Flats in ${building.area}`} />

            <Hero stats={stats} />
            <StatsStrip stats={stats} />
            <FlatsShowcase flats={flats} onBookTour={handleOpenBooking} />
            <Amenities />
            <Gallery />
            <HowItWorks />
            <Testimonials />
            <ContactSection />

            {/* Modal */}
            <TourBookingModal isOpen={isBookingModalOpen} onClose={() => setIsBookingModalOpen(false)} flat={selectedFlat} />
        </FrontendLayout>
    );
}
